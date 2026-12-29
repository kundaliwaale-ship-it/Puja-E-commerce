import { createClient } from "@supabase/supabase-js";
import { getServerEnv, requirePublicSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Server-only Supabase admin client using the Service Role key.
 * Bypasses RLS — use strictly for trusted server workflows (webhooks,
 * inventory reconciliation, or verified admin operations).
 * NEVER import this file in Client Components.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "createSupabaseAdminClient() cannot be executed in a browser environment."
    );
  }

  const { supabaseUrl } = requirePublicSupabaseEnv();
  const { supabaseServiceRoleKey } = getServerEnv();

  if (!supabaseServiceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY in server environment."
    );
  }

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
