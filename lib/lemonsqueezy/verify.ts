import crypto from "crypto";

/**
 * Verify a Lemon Squeezy webhook. LS signs the RAW body with
 * HMAC-SHA256 using LEMON_SQUEEZY_WEBHOOK_SECRET and sends it in the
 * `x-signature` header (hex).
 *
 * Pass the RAW request body.
 */
export function verifyLemonSqueezySignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signatureHeader);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Map a Lemon Squeezy variant/product name to an internal plan tier. */
export function planFromVariant(variantName: string): "starter" | "pro" | "team" {
  const v = variantName.toLowerCase();
  if (v.includes("team")) return "team";
  if (v.includes("pro")) return "pro";
  return "starter";
}
