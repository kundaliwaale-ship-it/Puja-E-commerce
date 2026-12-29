import { NextResponse } from "next/server";
import { getRazorpayServerConfig } from "@/lib/razorpay/config";

/**
 * Future Razorpay webhook endpoint.
 * Signature verification (x-razorpay-signature) and idempotent order/payment
 * reconciliation using createSupabaseAdminClient() will be wired in the payment phase.
 */
export async function POST() {
  const config = getRazorpayServerConfig();

  if (!config.isWebhookConfigured) {
    return NextResponse.json(
      {
        status: "unconfigured",
        message: "Razorpay webhook secret is not configured yet.",
      },
      { status: 501 }
    );
  }

  return NextResponse.json(
    {
      status: "pending_implementation",
      message: "Razorpay webhook handler is scaffolded for a later phase.",
    },
    { status: 501 }
  );
}
