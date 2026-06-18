import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCheckout, variantForPlan } from "@/lib/lemonsqueezy/checkout";
import { logError } from "@/lib/logger";
import { enforce } from "@/lib/ratelimit";

export const runtime = "nodejs";

/**
 * Start a paid checkout. Linked from pricing/settings as
 * `/api/billing/checkout?plan=pro`. Requires a signed-in user, then redirects
 * to the Lemon Squeezy hosted checkout. Plan access is only granted later, by
 * the verified billing webhook — never here.
 */
export async function GET(req: Request) {
  const limited = enforce(req, "checkout", 20, 60_000);
  if (limited) return limited;

  const url = new URL(req.url);
  const plan = url.searchParams.get("plan") ?? "";

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(new URL("/auth?next=/settings", url.origin));
  }

  const variantId = variantForPlan(plan);
  if (!variantId) {
    return NextResponse.redirect(
      new URL("/settings?info=billing-setup-required", url.origin),
    );
  }

  try {
    const checkoutUrl = await createCheckout(
      variantId,
      user.id,
      user.email ?? "",
    );
    return NextResponse.redirect(checkoutUrl);
  } catch (err) {
    await logError(
      "billing.checkout",
      err instanceof Error ? err.message : "checkout failed",
      { plan },
      user.id,
    );
    return NextResponse.redirect(new URL("/settings?error=billing", url.origin));
  }
}
