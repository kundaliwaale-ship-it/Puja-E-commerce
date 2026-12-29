import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Address, AddressInsert, AddressUpdate } from "@/types";

export const addressService = {
  async listUserAddresses(userId: string): Promise<Address[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch addresses: ${error.message}`);
    return data ?? [];
  },

  async createAddress(input: AddressInsert): Promise<Address> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("addresses")
      .insert(input)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to create address: ${error.message}`);
    return data;
  },

  async updateAddress(id: string, input: AddressUpdate): Promise<Address> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("addresses")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to update address: ${error.message}`);
    return data;
  },

  async deleteAddress(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("addresses").delete().eq("id", id);

    if (error) throw new Error(`Failed to delete address: ${error.message}`);
  },
};
