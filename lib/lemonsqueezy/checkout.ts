const API = "https://api.lemonsqueezy.com/v1/checkouts";

/** Map an internal plan to its Lemon Squeezy variant id (from env). */
export function variantForPlan(plan: string): string | null {
  switch (plan) {
    case "starter":
      return process.env.LEMON_SQUEEZY_VARIANT_STARTER ?? null;
    case "pro":
      return process.env.LEMON_SQUEEZY_VARIANT_PRO ?? null;
    case "team":
      return process.env.LEMON_SQUEEZY_VARIANT_TEAM ?? null;
    default:
      return null;
  }
}

/**
 * Create a hosted Lemon Squeezy checkout for a plan and return its URL.
 * `userId` is stamped into custom_data so the billing webhook can map the
 * confirmed payment back to the right user.
 */
export async function createCheckout(
  variantId: string,
  userId: string,
  email: string,
): Promise<string> {
  const storeId = process.env.LEMON_SQUEEZY_STORE_ID;
  const apiKey = process.env.LEMON_SQUEEZY_API_KEY;
  if (!storeId || !apiKey) throw new Error("Lemon Squeezy is not configured");

  const res = await fetch(API, {
    method: "POST",
    headers: {
      Accept: "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: {
            email,
            custom: { user_id: userId },
          },
        },
        relationships: {
          store: { data: { type: "stores", id: storeId } },
          variant: { data: { type: "variants", id: variantId } },
        },
      },
    }),
  });

  if (!res.ok) throw new Error(`Lemon Squeezy checkout failed (${res.status})`);
  const json = (await res.json()) as { data?: { attributes?: { url?: string } } };
  const url = json.data?.attributes?.url;
  if (!url) throw new Error("Lemon Squeezy returned no checkout URL");
  return url;
}
