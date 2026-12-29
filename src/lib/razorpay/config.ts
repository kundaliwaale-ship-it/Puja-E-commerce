import { getPublicEnv, getServerEnv } from "@/lib/env";

/**
 * Server-only Razorpay readiness & configuration accessor.
 * Actual Razorpay SDK initialization will be wired in the payment integration phase.
 */
export function getRazorpayServerConfig() {
  if (typeof window !== "undefined") {
    throw new Error(
      "getRazorpayServerConfig() must never be called in the browser."
    );
  }

  const { razorpayKeyId } = getPublicEnv();
  const { razorpayKeySecret, razorpayWebhookSecret } = getServerEnv();

  return {
    keyId: razorpayKeyId,
    keySecret: razorpayKeySecret,
    webhookSecret: razorpayWebhookSecret,
    isConfigured: Boolean(razorpayKeyId && razorpayKeySecret),
    isWebhookConfigured: Boolean(razorpayWebhookSecret),
  };
}
