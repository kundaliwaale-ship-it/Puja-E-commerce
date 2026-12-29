import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminUser {
  id: string;
  email: string | null;
  fullName: string | null;
}

export async function getAdminUser(): Promise<{
  status: "unauthenticated" | "forbidden" | "ok";
  user: AdminUser | null;
}> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "unauthenticated", user: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return {
      status: "forbidden",
      user: {
        id: user.id,
        email: profile?.email ?? user.email ?? null,
        fullName: profile?.full_name ?? null,
      },
    };
  }

  return {
    status: "ok",
    user: {
      id: user.id,
      email: profile.email ?? user.email ?? null,
      fullName: profile.full_name ?? null,
    },
  };
}

export async function requireAdminApi(): Promise<
  | { ok: true; user: AdminUser }
  | { ok: false; response: NextResponse }
> {
  const result = await getAdminUser();
  if (result.status === "unauthenticated") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (result.status === "forbidden" || !result.user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden: admin role required" }, { status: 403 }),
    };
  }
  return { ok: true, user: result.user };
}
