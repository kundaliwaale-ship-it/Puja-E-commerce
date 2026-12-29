import { createBrowserClient } from "@supabase/ssr";
import { requirePublicSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Creates a Supabase client for Client Components.
 * Uses only public `NEXT_PUBLIC_*` environment variables.
 */
export function createSupabaseBrowserClient() {
  const { supabaseUrl, supabaseAnonKey } = requirePublicSupabaseEnv();
  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
