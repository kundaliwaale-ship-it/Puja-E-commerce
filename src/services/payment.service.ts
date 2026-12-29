import { getRazorpayServerConfig } from "@/lib/razorpay/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  InitiatePaymentInput,
  Payment,
  PaymentGatewayResult,
  VerifyPaymentInput,
} from "@/types";

/**
 * Payment orchestration boundary.
 * Prepared for Razorpay integration in a later phase without exposing secrets to the browser.
 */
export const paymentService = {
  getGatewayReadiness() {
    const razorpay = getRazorpayServerConfig();
    return {
      provider: "razorpay" as const,
      isConfigured: razorpay.isConfigured,
      isWebhookConfigured: razorpay.isWebhookConfigured,
    };
  },

  async listPaymentsForOrder(orderId: string): Promise<Payment[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .eq("order_id", orderId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch payments: ${error.message}`);
    return data ?? [];
  },

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<PaymentGatewayResult> {
    const config = getRazorpayServerConfig();
    if (!config.isConfigured) {
      throw new Error(
        "Razorpay is not configured yet. Set NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
      );
    }

    // Future phase: create Razorpay order via server SDK and persist pending payment row.
    throw new Error(
      `Razorpay order creation for order ${input.orderId} is reserved for the payment integration phase.`
    );
  },

  async verifyRazorpaySignature(
    input: VerifyPaymentInput
  ): Promise<{ verified: boolean }> {
    const config = getRazorpayServerConfig();
    if (!config.isConfigured) {
      throw new Error("Razorpay is not configured yet.");
    }

    // Future phase: compute HMAC-SHA256 using RAZORPAY_KEY_SECRET and compare with providerSignature.
    void input;
    return { verified: false };
  },
};
