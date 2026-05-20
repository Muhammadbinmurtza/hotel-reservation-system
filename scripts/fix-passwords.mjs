// Run: node --env-file=.env.local scripts/fix-passwords.mjs
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const users = [
  { email: "admin@hotel.pk", password: "Admin@12345" },
  { email: "reception@hotel.pk", password: "Staff@12345" },
  { email: "house@hotel.pk", password: "Staff@12345" },
  { email: "hooruladdan1@gmail.com", password: "Staff@12345" },
  { email: "hoor@gmail.com", password: "Staff@12345" },
  { email: "guest1@test.pk", password: "Guest@12345" },
  { email: "guest2@test.pk", password: "Guest@12345" },
];

async function main() {
  for (const u of users) {
    const { data: list } = await supabase.auth.admin.listUsers();
    const user = list?.users?.find((x) => x.email === u.email);
    if (!user) { console.log(`${u.email}: not found`); continue; }

    const { error } = await supabase.auth.admin.updateUserById(user.id, { password: u.password });
    if (error) { console.error(`${u.email}: ${error.message}`); }
    else { console.log(`Fixed ${u.email}`); }
  }
  console.log("Done. Try signing in now.");
}
main();
