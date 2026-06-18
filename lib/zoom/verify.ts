import crypto from "crypto";

/**
 * Verify a Zoom webhook request. Zoom signs each event with:
 *   v0:{timestamp}:{rawBody}  →  HMAC-SHA256 with ZOOM_WEBHOOK_SECRET_TOKEN
 *   header `x-zm-signature` = `v0={hex}`
 *
 * Pass the RAW (unparsed) request body — re-serializing JSON changes bytes
 * and breaks the signature.
 */
export function verifyZoomSignature(
  rawBody: string,
  signatureHeader: string | null,
  timestamp: string | null,
): boolean {
  const secret = process.env.ZOOM_WEBHOOK_SECRET_TOKEN;
  if (!secret || !signatureHeader || !timestamp) return false;

  const message = `v0:${timestamp}:${rawBody}`;
  const expected =
    "v0=" + crypto.createHmac("sha256", secret).update(message).digest("hex");

  return timingSafeEqual(expected, signatureHeader);
}

/**
 * Zoom sends a one-time `endpoint.url_validation` event when you register a
 * webhook. Respond with the encrypted token so Zoom trusts the endpoint.
 */
export function buildZoomUrlValidationResponse(plainToken: string) {
  const secret = process.env.ZOOM_WEBHOOK_SECRET_TOKEN!;
  const encryptedToken = crypto
    .createHmac("sha256", secret)
    .update(plainToken)
    .digest("hex");
  return { plainToken, encryptedToken };
}

function timingSafeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}
