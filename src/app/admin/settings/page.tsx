"use client";

import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

export default function AdminSettings() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Configuration</span>
          <h1 className="text-4xl font-black text-primary-900 mt-2 tracking-tight">Settings</h1>
          <p className="text-[oklch(0.5_0.01_75)] mt-2">Manage hotel configuration.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Hotel Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Hotel Name</Label><Input placeholder="Hotel Grand Islamabad" className="rounded-xl" /></div>
              <div className="space-y-2"><Label>Address</Label><Input placeholder="1-A, Constitution Avenue" className="rounded-xl" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>City</Label><Input placeholder="Islamabad" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Country</Label><Input placeholder="Pakistan" className="rounded-xl" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Phone</Label><Input placeholder="+92-51-2345678" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Email</Label><Input placeholder="info@hotelgrand.pk" className="rounded-xl" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white rounded-3xl border-[oklch(0.92_0.005_75)] shadow-xl overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            <CardHeader><CardTitle className="text-xl font-bold text-primary-900">Policies</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Check-In Time</Label><Input defaultValue="14:00" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Check-Out Time</Label><Input defaultValue="11:00" className="rounded-xl" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Tax Rate (%)</Label><Input defaultValue="16" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Currency</Label><Input defaultValue="PKR" className="rounded-xl" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Cancellation (hours)</Label><Input defaultValue="24" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Deposit (%)</Label><Input defaultValue="20" className="rounded-xl" /></div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex justify-end">
          <Button className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 font-bold rounded-xl shadow-lg shadow-yellow-500/20 px-8">
            <Save className="size-4 mr-2" />Save Settings
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
