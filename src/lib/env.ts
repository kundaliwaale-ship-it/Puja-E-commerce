/**
 * Environment variable helpers.
 *
 * Public variables (`NEXT_PUBLIC_*`) are safe for browser and server use.
 * Server-only variables must only be accessed from Server Components,
 * Route Handlers, Server Actions, or server services.
 */

export function getPublicEnv() {
  return {
    supabaseUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim(),
    supabaseAnonKey: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim(),
    appUrl: (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").trim(),
    razorpayKeyId: (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "").trim(),
  };
}

export function requirePublicSupabaseEnv() {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in environment."
    );
  }
  return { supabaseUrl, supabaseAnonKey };
}

export function getServerEnv() {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must never be called in the browser.");
  }

  return {
    supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim(),
    razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET ?? "").trim(),
    razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET ?? "").trim(),
  };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  return Boolean(supabaseUrl && supabaseAnonKey);
}
