import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Coupon, CouponInsert, CouponUpdate } from "@/types";

export const couponService = {
  async getActiveCouponByCode(code: string): Promise<Coupon | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code.trim().toUpperCase())
      .eq("is_active", true)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch coupon: ${error.message}`);
    return data;
  },

  async listCoupons(): Promise<Coupon[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch coupons: ${error.message}`);
    return data ?? [];
  },

  async createCoupon(input: CouponInsert): Promise<Coupon> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("coupons")
      .insert({ ...input, code: input.code.trim().toUpperCase() })
      .select("*")
      .single();

    if (error) throw new Error(`Failed to create coupon: ${error.message}`);
    return data;
  },

  async updateCoupon(id: string, input: CouponUpdate): Promise<Coupon> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("coupons")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to update coupon: ${error.message}`);
    return data;
  },
};
