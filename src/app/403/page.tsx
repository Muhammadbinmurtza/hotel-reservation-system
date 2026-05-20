import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-900">
      <div className="text-center max-w-md px-4">
        <div className="size-28 rounded-3xl bg-gradient-to-br from-red-500/20 to-rose-500/20 border border-red-500/10 flex items-center justify-center mx-auto mb-8 backdrop-blur-sm">
          <ShieldAlert className="size-14 text-red-400" />
        </div>
        <h1 className="text-8xl font-black text-white mb-2 tracking-tight">403</h1>
        <h2 className="text-2xl font-bold text-white mb-3">Access Forbidden</h2>
        <p className="text-white/40 mb-10 leading-relaxed">You don&apos;t have permission to access this page. Please contact your administrator.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/" className="px-6 py-3 rounded-2xl border border-white/10 text-white/70 font-semibold hover:bg-white/5 transition-all">Go Home</Link>
          <Link href="/login" className="px-6 py-3 rounded-2xl bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-xl shadow-yellow-500/25">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
