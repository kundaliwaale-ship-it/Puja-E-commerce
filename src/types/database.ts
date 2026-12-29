export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "customer" | "admin";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";
export type OrderInventoryState =
  | "none"
  | "reserved"
  | "deducted"
  | "released";
export type PaymentStatus =
  | "pending"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded";
export type PaymentProvider = "razorpay";
export type CartStatus = "active" | "converted" | "abandoned";
export type CartItemType = "package" | "product";
export type CouponDiscountType = "percentage" | "fixed_paise";
export type InventoryMovementReason =
  | "initial_stock"
  | "restock"
  | "order_reservation"
  | "order_release"
  | "order_fulfillment"
  | "manual_adjustment";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          phone: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string | null;
          full_name?: string | null;
          phone?: string | null;
          role?: UserRole;
          updated_at?: string;
        };
        Relationships: [];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          recipient_name: string;
          phone: string;
          line1: string;
          line2: string | null;
          landmark: string | null;
          city: string;
          state: string;
          postal_code: string;
          country: string;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label?: string;
          recipient_name: string;
          phone: string;
          line1: string;
          line2?: string | null;
          landmark?: string | null;
          city: string;
          state: string;
          postal_code: string;
          country?: string;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          label?: string;
          recipient_name?: string;
          phone?: string;
          line1?: string;
          line2?: string | null;
          landmark?: string | null;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
          is_default?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          sort_order?: number;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string | null;
          sku: string;
          name: string;
          hindi_name: string | null;
          slug: string;
          description: string | null;
          unit_label: string;
          unit_quantity: number;
          measurement_unit: string;
          price_paise: number;
          purchase_price_paise: number | null;
          image_url: string | null;
          is_active: boolean;
          is_sold_individually: boolean;
          is_demo_data: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id?: string | null;
          sku: string;
          name: string;
          hindi_name?: string | null;
          slug: string;
          description?: string | null;
          unit_label?: string;
          unit_quantity?: number;
          measurement_unit?: string;
          price_paise: number;
          purchase_price_paise?: number | null;
          image_url?: string | null;
          is_active?: boolean;
          is_sold_individually?: boolean;
          is_demo_data?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string | null;
          sku?: string;
          name?: string;
          hindi_name?: string | null;
          slug?: string;
          description?: string | null;
          unit_label?: string;
          unit_quantity?: number;
          measurement_unit?: string;
          price_paise?: number;
          purchase_price_paise?: number | null;
          image_url?: string | null;
          is_active?: boolean;
          is_sold_individually?: boolean;
          is_demo_data?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      puja_packages: {
        Row: {
          id: string;
          name: string;
          hindi_name: string | null;
          slug: string;
          puja_type: string;
          subtitle: string | null;
          description: string | null;
          price_paise: number;
          image_url: string | null;
          is_active: boolean;
          is_featured: boolean;
          is_demo_data: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          hindi_name?: string | null;
          slug: string;
          puja_type: string;
          subtitle?: string | null;
          description?: string | null;
          price_paise: number;
          image_url?: string | null;
          is_active?: boolean;
          is_featured?: boolean;
          is_demo_data?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          hindi_name?: string | null;
          slug?: string;
          puja_type?: string;
          subtitle?: string | null;
          description?: string | null;
          price_paise?: number;
          image_url?: string | null;
          is_active?: boolean;
          is_featured?: boolean;
          is_demo_data?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      package_items: {
        Row: {
          id: string;
          package_id: string;
          product_id: string;
          quantity: number;
          measurement_unit: string;
          is_optional: boolean;
          sort_order: number;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          package_id: string;
          product_id: string;
          quantity?: number;
          measurement_unit?: string;
          is_optional?: boolean;
          sort_order?: number;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          quantity?: number;
          measurement_unit?: string;
          is_optional?: boolean;
          sort_order?: number;
          notes?: string | null;
        };
        Relationships: [];
      };
      inventory: {
        Row: {
          product_id: string;
          quantity_on_hand: number;
          quantity_reserved: number;
          low_stock_threshold: number;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          quantity_on_hand?: number;
          quantity_reserved?: number;
          low_stock_threshold?: number;
          updated_at?: string;
        };
        Update: {
          quantity_on_hand?: number;
          quantity_reserved?: number;
          low_stock_threshold?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      inventory_movements: {
        Row: {
          id: string;
          product_id: string;
          delta: number;
          reason: InventoryMovementReason;
          reference_id: string | null;
          created_by: string | null;
          idempotency_key: string | null;
          balance_after: number | null;
          reserved_after: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          delta: number;
          reason: InventoryMovementReason;
          reference_id?: string | null;
          created_by?: string | null;
          idempotency_key?: string | null;
          balance_after?: number | null;
          reserved_after?: number | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      carts: {
        Row: {
          id: string;
          user_id: string | null;
          session_token: string | null;
          status: CartStatus;
          expires_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          session_token?: string | null;
          status?: CartStatus;
          expires_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string | null;
          session_token?: string | null;
          status?: CartStatus;
          expires_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          cart_id: string;
          item_type: CartItemType;
          package_id: string | null;
          product_id: string | null;
          parent_cart_item_id: string | null;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          cart_id: string;
          item_type: CartItemType;
          package_id?: string | null;
          product_id?: string | null;
          parent_cart_item_id?: string | null;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          cart_id?: string;
          quantity?: number;
          parent_cart_item_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          user_id: string | null;
          status: OrderStatus;
          inventory_state: OrderInventoryState;
          reservation_expires_at: string | null;
          currency: string;
          subtotal_paise: number;
          shipping_paise: number;
          discount_paise: number;
          total_paise: number;
          coupon_id: string | null;
          coupon_code: string | null;
          shipping_address: Json;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          user_id?: string | null;
          status?: OrderStatus;
          inventory_state?: OrderInventoryState;
          reservation_expires_at?: string | null;
          currency?: string;
          subtotal_paise: number;
          shipping_paise?: number;
          discount_paise?: number;
          total_paise: number;
          coupon_id?: string | null;
          coupon_code?: string | null;
          shipping_address: Json;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          status?: OrderStatus;
          inventory_state?: OrderInventoryState;
          reservation_expires_at?: string | null;
          shipping_address?: Json;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          item_type: CartItemType;
          package_id: string | null;
          product_id: string | null;
          parent_order_item_id: string | null;
          title_snapshot: string;
          sku_snapshot: string | null;
          unit_label_snapshot: string | null;
          package_contents_snapshot: Json | null;
          unit_price_paise: number;
          quantity: number;
          line_total_paise: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          item_type: CartItemType;
          package_id?: string | null;
          product_id?: string | null;
          parent_order_item_id?: string | null;
          title_snapshot: string;
          sku_snapshot?: string | null;
          unit_label_snapshot?: string | null;
          package_contents_snapshot?: Json | null;
          unit_price_paise: number;
          quantity: number;
          line_total_paise: number;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          order_id: string;
          provider: PaymentProvider;
          provider_order_id: string | null;
          provider_payment_id: string | null;
          provider_signature: string | null;
          amount_paise: number;
          currency: string;
          status: PaymentStatus;
          captured_at: string | null;
          failed_reason: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          provider?: PaymentProvider;
          provider_order_id?: string | null;
          provider_payment_id?: string | null;
          provider_signature?: string | null;
          amount_paise: number;
          currency?: string;
          status?: PaymentStatus;
          captured_at?: string | null;
          failed_reason?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          provider_order_id?: string | null;
          provider_payment_id?: string | null;
          provider_signature?: string | null;
          status?: PaymentStatus;
          captured_at?: string | null;
          failed_reason?: string | null;
          metadata?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          description: string | null;
          discount_type: CouponDiscountType;
          discount_value: number;
          min_order_paise: number;
          max_discount_paise: number | null;
          usage_limit: number | null;
          used_count: number;
          starts_at: string | null;
          expires_at: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          description?: string | null;
          discount_type: CouponDiscountType;
          discount_value: number;
          min_order_paise?: number;
          max_discount_paise?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          description?: string | null;
          discount_type?: CouponDiscountType;
          discount_value?: number;
          min_order_paise?: number;
          max_discount_paise?: number | null;
          usage_limit?: number | null;
          used_count?: number;
          starts_at?: string | null;
          expires_at?: string | null;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      settings: {
        Row: {
          key: string;
          value: Json;
          description: string | null;
          is_public: boolean;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          description?: string | null;
          is_public?: boolean;
          updated_at?: string;
        };
        Update: {
          value?: Json;
          description?: string | null;
          is_public?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      get_package_availability: {
        Args: { p_package_id: string };
        Returns: number;
      };
      calculate_cart_product_requirements: {
        Args: { p_cart_id: string };
        Returns: Array<{ product_id: string; required_qty: number }>;
      };
      calculate_order_product_requirements: {
        Args: { p_order_id: string };
        Returns: Array<{ product_id: string; required_qty: number }>;
      };
      reserve_order_inventory: {
        Args: { p_order_id: string; p_actor_id?: string | null };
        Returns: Json;
      };
      release_order_inventory: {
        Args: { p_order_id: string; p_actor_id?: string | null };
        Returns: Json;
      };
      confirm_order_inventory_deduction: {
        Args: { p_order_id: string; p_actor_id?: string | null };
        Returns: Json;
      };
      adjust_product_inventory: {
        Args: {
          p_product_id: string;
          p_delta: number;
          p_reason?: string;
          p_reference_id?: string | null;
          p_idempotency_key?: string | null;
        };
        Returns: Database["public"]["Tables"]["inventory"]["Row"];
      };
    };
    Enums: Record<string, never>;
  };
}
