"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await login(email, password);
      const role = result.data?.user?.role || "guest";
      const map: Record<string, string> = { guest: "/guest/dashboard", receptionist: "/staff/dashboard", housekeeping: "/housekeeping/dashboard", admin: "/admin/dashboard" };
      toast.success("Welcome back!");
      router.push(map[role] || "/guest/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-primary-900">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(234,179,8,0.08)_0%,transparent_60%)]" />
        <div className="absolute top-40 left-20 w-96 h-96 border border-yellow-500/10 rounded-full" />
        <div className="absolute bottom-40 right-20 w-64 h-64 border border-blue-500/10 rounded-full" />
        <div className="relative z-10 text-center px-16">
          <div className="size-28 rounded-3xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-yellow-500/30">
            <span className="text-5xl font-black text-primary-900">HG</span>
          </div>
          <h2 className="text-5xl font-black text-white mb-5 tracking-tight">Welcome Back</h2>
          <p className="text-lg text-white/40 max-w-xs mx-auto">Sign in to manage your reservations, bookings, and account.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-[oklch(0.98_0.005_75)] lg:rounded-l-[3rem]">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-12 justify-center">
            <div className="size-10 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-lg shadow-yellow-500/20">
              <span className="text-primary-900 font-extrabold text-sm">HG</span>
            </div>
            <span className="text-xl font-bold text-primary-900">Hotel Grand</span>
          </div>

          <div className="space-y-2 mb-8">
            <h1 className="text-4xl font-black text-primary-900 tracking-tight">Sign In</h1>
            <p className="text-[oklch(0.5_0.01_75)]">Enter your credentials to access your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-primary-900">Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="pl-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl text-base" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold text-primary-900">Password</Label>
                <a href="#" className="text-xs text-yellow-500 font-semibold hover:text-yellow-600 transition-colors">Forgot?</a>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                <Input type={show ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-11 pr-11 h-12 bg-white border-[oklch(0.88_0.005_75)] rounded-2xl text-base" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[oklch(0.5_0.01_75)] hover:text-primary-900 transition-colors">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-12 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-primary-900 font-bold rounded-2xl shadow-xl shadow-yellow-500/25 text-base" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
            <p className="text-center text-sm text-[oklch(0.5_0.01_75)]">
              Don&apos;t have an account?{" "}
              <a href="/register" className="text-yellow-500 font-bold hover:text-yellow-600 transition-colors">Register</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
