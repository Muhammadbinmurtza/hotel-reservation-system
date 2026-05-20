import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

async function main() {
  const email = "muhammad@gmail.com";
  const password = "Admin@12345";

  const { data: list } = await supabase.auth.admin.listUsers();
  const user = list?.users?.find((x) => x.email === email);

  if (!user) {
    console.log("User not found. Creating...");
    const { data, error } = await supabase.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { full_name: "Muhammad Admin" },
    });
    if (error) { console.error("Create error:", error.message); return; }
    if (data?.user) {
      await supabase.from("profiles").update({ role: "admin", full_name: "Muhammad Admin" }).eq("id", data.user.id);
      console.log("Created and set as admin");
    }
  } else {
    console.log("Found user. Updating role and password...");
    await supabase.auth.admin.updateUserById(user.id, { password });
    await supabase.from("profiles").update({ role: "admin", full_name: "Muhammad Admin" }).eq("id", user.id);
    console.log("Updated to admin role. Password set to: Admin@12345");
  }
  console.log("Done");
}
main();
