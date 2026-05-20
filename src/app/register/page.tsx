"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Lock, User, Phone, Eye, EyeOff, Sparkles, Hotel, Shield, Star } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      await register(form);
      const loginResult = await login(form.email, form.password);
      const user = loginResult.data?.user;
      toast.success("Account created! Welcome to Hotel Grand.");
      const role = user?.role || "guest";
      const map: Record<string, string> = { guest: "/guest/dashboard", receptionist: "/staff/dashboard", housekeeping: "/housekeeping/dashboard", admin: "/admin/dashboard" };
      router.push(map[role] || "/guest/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-[oklch(0.97_0.005_75)]">
      <div className="hidden lg:flex lg:w-[45%] bg-primary-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(234,179,8,0.1)_0%,transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        <div className="absolute top-20 -right-20 w-[500px] h-[500px] border border-yellow-500/10 rounded-full" />
        <div className="absolute -bottom-20 left-20 w-[400px] h-[400px] border border-blue-500/10 rounded-full" />
        <div className="relative z-10 text-center px-16">
          <div className="size-32 rounded-[2rem] bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-yellow-500/30 rotate-3 hover:rotate-0 transition-all duration-500">
            <span className="text-5xl font-black text-primary-900 -rotate-3 hover:rotate-0 transition-all">HG</span>
          </div>
          <h2 className="text-5xl font-black text-white mb-6 tracking-tight">Join Hotel Grand</h2>
          <p className="text-lg text-white/40 max-w-sm mx-auto mb-12 leading-relaxed">Create an account to book rooms, manage reservations, and enjoy exclusive perks.</p>
          <div className="space-y-5 max-w-xs mx-auto">
            {[
              { icon: <Hotel className="size-4" />, text: "Easy room booking" },
              { icon: <Shield className="size-4" />, text: "Secure payments" },
              { icon: <Star className="size-4" />, text: "Exclusive member rates" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-white/60 text-sm">
                <div className="size-8 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-yellow-400">{item.icon}</div>
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="size-10 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-lg">
              <span className="text-primary-900 font-extrabold text-sm">HG</span>
            </div>
            <span className="text-xl font-bold text-primary-900">Hotel Grand</span>
          </div>

          <div className="bg-white rounded-[2rem] border border-[oklch(0.9_0.005_75)] shadow-2xl p-8 md:p-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="size-10 rounded-2xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-md">
                <Sparkles className="size-5 text-primary-900" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-primary-900 tracking-tight">Create Account</h1>
                <p className="text-sm text-[oklch(0.5_0.01_75)] mt-0.5">Fill in the details to get started.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-1.5">
                <Label className="text-sm font-bold text-primary-900">Full Name</Label>
                <div className="relative group">
                  <div className="absolute left-0 top-0 bottom-0 w-12 rounded-2xl bg-gradient-to-br from-yellow-300/20 to-yellow-500/20 flex items-center justify-center group-focus-within:from-yellow-300/30 group-focus-within:to-yellow-500/30 transition-all">
                    <User className="size-4 text-yellow-600" />
                  </div>
                  <Input placeholder="John Doe" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required className="pl-14 h-13 bg-[oklch(0.98_0.005_75)] border-[oklch(0.9_0.005_75)] rounded-2xl text-base focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-primary-900">Email</Label>
                  <div className="relative group">
                    <div className="absolute left-0 top-0 bottom-0 w-12 rounded-2xl bg-gradient-to-br from-yellow-300/20 to-yellow-500/20 flex items-center justify-center group-focus-within:from-yellow-300/30 group-focus-within:to-yellow-500/30 transition-all">
                      <Mail className="size-4 text-yellow-600" />
                    </div>
                    <Input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="pl-14 h-13 bg-[oklch(0.98_0.005_75)] border-[oklch(0.9_0.005_75)] rounded-2xl text-base focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-primary-900">Phone</Label>
                  <div className="relative group">
                    <div className="absolute left-0 top-0 bottom-0 w-12 rounded-2xl bg-gradient-to-br from-yellow-300/20 to-yellow-500/20 flex items-center justify-center group-focus-within:from-yellow-300/30 group-focus-within:to-yellow-500/30 transition-all">
                      <Phone className="size-4 text-yellow-600" />
                    </div>
                    <Input placeholder="+92-300..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required className="pl-14 h-13 bg-[oklch(0.98_0.005_75)] border-[oklch(0.9_0.005_75)] rounded-2xl text-base focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-bold text-primary-900">Password</Label>
                <div className="relative group">
                  <div className="absolute left-0 top-0 bottom-0 w-12 rounded-2xl bg-gradient-to-br from-yellow-300/20 to-yellow-500/20 flex items-center justify-center group-focus-within:from-yellow-300/30 group-focus-within:to-yellow-500/30 transition-all">
                    <Lock className="size-4 text-yellow-600" />
                  </div>
                  <Input type={show ? "text" : "password"} placeholder="Min. 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="pl-14 pr-12 h-13 bg-[oklch(0.98_0.005_75)] border-[oklch(0.9_0.005_75)] rounded-2xl text-base focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all" />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[oklch(0.5_0.01_75)] hover:text-primary-900 transition-colors">
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-bold text-primary-900">Confirm Password</Label>
                <div className="relative group">
                  <div className="absolute left-0 top-0 bottom-0 w-12 rounded-2xl bg-gradient-to-br from-yellow-300/20 to-yellow-500/20 flex items-center justify-center group-focus-within:from-yellow-300/30 group-focus-within:to-yellow-500/30 transition-all">
                    <Lock className="size-4 text-yellow-600" />
                  </div>
                  <Input type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required className="pl-14 h-13 bg-[oklch(0.98_0.005_75)] border-[oklch(0.9_0.005_75)] rounded-2xl text-base focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 transition-all" />
                </div>
              </div>

              <Button type="submit" className="w-full h-13 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-primary-900 font-bold rounded-2xl shadow-xl shadow-yellow-500/25 text-base mt-2 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/30 active:scale-[0.98]" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin size-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Creating account...
                  </span>
                ) : "Create Account"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-[oklch(0.93_0.005_75)]">
              <p className="text-center text-sm text-[oklch(0.5_0.01_75)]">
                Already have an account?{" "}
                <a href="/login" className="text-yellow-500 font-bold hover:text-yellow-600 transition-colors">Sign in</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
