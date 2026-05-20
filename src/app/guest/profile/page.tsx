"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { Save, User, Mail, Phone, Globe } from "lucide-react";

export default function GuestProfile() {
  const user = useAuthStore((s) => s.user);

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Account</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">My Profile</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage your personal information.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden lg:col-span-1">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardContent className="p-8 text-center">
              <div className="size-28 rounded-[2rem] bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-yellow-500/30">
                <span className="text-4xl font-black text-primary-900">{user?.fullName?.split(" ").map(n => n[0]).join("") || "U"}</span>
              </div>
              <p className="text-2xl font-bold text-primary-900">{user?.fullName}</p>
              <p className="text-sm text-[oklch(0.5_0.01_75)] mt-1">{user?.email}</p>
              <span className="inline-block mt-4 px-5 py-2 rounded-full bg-primary-900 text-white text-xs font-bold capitalize shadow-md">{user?.role}</span>
              <div className="mt-6 pt-6 border-t border-[oklch(0.93_0.005_75)] text-left space-y-3 text-sm">
                <div className="flex items-center gap-3 text-[oklch(0.5_0.01_75)]"><Mail className="size-4 text-yellow-500" />{user?.email}</div>
                <div className="flex items-center gap-3 text-[oklch(0.5_0.01_75)]"><User className="size-4 text-yellow-500" />{user?.fullName}</div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden lg:col-span-2">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Personal Details</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary-900">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                    <Input defaultValue={user?.fullName} className="pl-11 h-12 bg-[oklch(0.98_0.005_75)] border-[oklch(0.88_0.005_75)] rounded-2xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary-900">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                    <Input defaultValue={user?.email} className="pl-11 h-12 bg-[oklch(0.98_0.005_75)] border-[oklch(0.88_0.005_75)] rounded-2xl" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary-900">Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                    <Input placeholder="+92-300-1234567" className="pl-11 h-12 bg-[oklch(0.98_0.005_75)] border-[oklch(0.88_0.005_75)] rounded-2xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary-900">Nationality</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[oklch(0.5_0.01_75)]" />
                    <Input placeholder="Pakistani" className="pl-11 h-12 bg-[oklch(0.98_0.005_75)] border-[oklch(0.88_0.005_75)] rounded-2xl" />
                  </div>
                </div>
              </div>
              <div className="pt-4">
                <Button className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 font-bold rounded-2xl shadow-lg shadow-yellow-500/20 px-8 h-12 text-base" onClick={() => toast.success("Profile updated")}>
                  <Save className="size-4 mr-2" />Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
