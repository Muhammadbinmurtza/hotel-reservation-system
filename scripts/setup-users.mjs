import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const users = [
  { email: "admin@hotel.pk", password: "Admin@12345", fullName: "Admin User", role: "admin" },
  { email: "reception@hotel.pk", password: "Staff@12345", fullName: "Fatima Khan", role: "receptionist" },
  { email: "house@hotel.pk", password: "Staff@12345", fullName: "Zara Mahmood", role: "housekeeping" },
  { email: "hooruladdan1@gmail.com", password: "Staff@12345", fullName: "Hoor Ul Addan", role: "receptionist" },
  { email: "hoor@gmail.com", password: "Staff@12345", fullName: "Hoor", role: "receptionist" },
  { email: "guest1@test.pk", password: "Guest@12345", fullName: "Ali Raza", role: "guest" },
  { email: "guest2@test.pk", password: "Guest@12345", fullName: "Sana Tariq", role: "guest" },
  { email: "muhammad@gmail.com", password: "Admin@12345", fullName: "Muhammad Admin", role: "admin" },
];

async function main() {
  for (const u of users) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email, password: u.password, email_confirm: true,
      user_metadata: { full_name: u.fullName },
    });
    if (error) {
      console.log(`${u.email}: ${error.message}`);
    } else if (data?.user) {
      await supabase.from("profiles").update({ role: u.role, full_name: u.fullName }).eq("id", data.user.id);
      console.log(`Created ${u.email}`);
    }
  }
  console.log("Done");
}
main();
