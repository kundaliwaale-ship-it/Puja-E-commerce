import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json, Setting } from "@/types";

export const settingsService = {
  async getSetting(key: string): Promise<Setting | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("key", key)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch setting: ${error.message}`);
    return data;
  },

  async upsertSetting(
    key: string,
    value: Json,
    options?: { description?: string; isPublic?: boolean }
  ): Promise<Setting> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("settings")
      .upsert(
        {
          key,
          value,
          description: options?.description ?? null,
          is_public: options?.isPublic ?? false,
        },
        { onConflict: "key" }
      )
      .select("*")
      .single();

    if (error) throw new Error(`Failed to save setting: ${error.message}`);
    return data;
  },
};
