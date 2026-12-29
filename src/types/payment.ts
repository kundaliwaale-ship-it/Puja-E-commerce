import type { Database, PaymentProvider, PaymentStatus } from "@/types/database";

export type Payment = Database["public"]["Tables"]["payments"]["Row"];

export interface InitiatePaymentInput {
  orderId: string;
  amountPaise: number;
  currency?: string;
  provider: PaymentProvider;
}

export interface VerifyPaymentInput {
  orderId: string;
  providerOrderId: string;
  providerPaymentId: string;
  providerSignature: string;
}

export interface PaymentGatewayResult {
  paymentId: string;
  provider: PaymentProvider;
  providerOrderId: string | null;
  status: PaymentStatus;
}
