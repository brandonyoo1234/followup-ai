import { NextResponse } from "next/server";
import {
  verifyLemonSqueezySignature,
  planFromVariant,
} from "@/lib/lemonsqueezy/verify";
import { createAdminClient } from "@/lib/supabase/admin";
import { logError } from "@/lib/logger";
import type { Plan } from "@/lib/types";
import { enforce } from "@/lib/ratelimit";

export const runtime = "nodejs";

interface LSEvent {
  meta: { event_name: string; custom_data?: { user_id?: string } };
  data: {
    id: string;
    attributes: {
      variant_name?: string;
      user_email?: string;
      status?: string;
    };
  };
}

const ACTIVE_STATUSES = ["active", "on_trial", "paid"];

export async function POST(req: Request) {
  const limited = enforce(req, "wh-ls", 300, 10_000);
  if (limited) return limited;

  const raw = await req.text();
  const signature = req.headers.get("x-signature");

  // Verify signature BEFORE trusting any field.
  if (!verifyLemonSqueezySignature(raw, signature)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  let body: LSEvent;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const event = body.meta.event_name;
  const attrs = body.data.attributes;
  const lemonSqueezyId = body.data.id;
  const userId = body.meta.custom_data?.user_id ?? null;
  const email = attrs.user_email ?? null;

  try {
    // Determine the new plan from the event.
    let plan: Plan | null = null;
    if (
      event === "subscription_created" ||
      event === "subscription_updated" ||
      event === "order_created"
    ) {
      const active = !attrs.status || ACTIVE_STATUSES.includes(attrs.status);
      // Never grant access without a confirmed, active payment status.
      plan = active ? planFromVariant(attrs.variant_name ?? "") : "free";
    } else if (
      event === "subscription_cancelled" ||
      event === "subscription_expired"
    ) {
      plan = "free";
    }

    if (plan) {
      const patch = { plan, lemon_squeezy_id: lemonSqueezyId };
      const target = userId
        ? admin.from("users").update(patch).eq("id", userId)
        : email
          ? admin.from("users").update(patch).eq("email", email)
          : null;

      if (!target) {
        await logError("webhook.lemonsqueezy", "no user_id or email on event", {
          event,
        });
      } else {
        await target;
      }
    }
  } catch (err) {
    await logError(
      "webhook.lemonsqueezy",
      err instanceof Error ? err.message : "handler failed",
      { event },
    );
  }

  return NextResponse.json({ received: true });
}
