import { createClient } from "@supabase/supabase-js";
import { requirePublicSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Cookie-less Supabase client for public read-only catalog data.
 * Uses only the anon key (strictly subject to RLS). Avoids reading request
 * cookies on every catalog fetch and enables faster batched queries.
 */
let cachedPublicClient: ReturnType<typeof createClient<Database>> | null = null;

export function createSupabasePublicClient() {
  if (!cachedPublicClient) {
    const { supabaseUrl, supabaseAnonKey } = requirePublicSupabaseEnv();
    cachedPublicClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedPublicClient;
}
