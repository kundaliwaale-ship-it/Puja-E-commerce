import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

if (!url || !serviceKey) {
  throw new Error("Missing Supabase env vars in .env.local");
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function run() {
  const { error } = await admin.from("settings").upsert(
    {
      key: "contact_info",
      is_public: true,
      description: "Public storefront address, phone, email, and working hours",
      value: {
        phone: "7488359380",
        email: "kundaliwaale@gmail.com",
        working_hours: "9 AM – 9 PM",
        address: "Chutia, Ranchi, Jharkhand – 834001",
      },
    },
    { onConflict: "key" }
  );

  if (error) throw new Error(`Failed to upsert contact_info: ${error.message}`);
  console.log("Saved public contact_info setting to Supabase.");
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
