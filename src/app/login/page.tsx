"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KalashCrest } from "@/components/CulturalMotifs";
import { Button, Card, Input } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Lock, LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Sign in failed", description: data.error });
        return;
      }
      toast({ type: "success", title: "Welcome back to Sajilo Milan" });
      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      toast({ type: "error", title: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (id: string, pass: string) => {
    setIdentifier(id);
    setPassword(pass);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <Card className="p-8">
            <div className="text-center">
              <KalashCrest className="mx-auto h-12 w-12" />
              <h1 className="mt-4 font-serif text-3xl font-bold text-[#702C3B]">Member Sign In</h1>
              <p className="mt-1 text-sm text-[#302A28]/70">
                Sign in with your email or verified mobile number.
              </p>
            </div>

            <form onSubmit={submitLogin} className="mt-6 space-y-4">
              <Input
                label="Email or Mobile Number"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="aashika@example.com or 9841223344"
              />
              <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-xs font-medium text-[#702C3B] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Button type="submit" variant="primary" className="w-full" loading={loading}>
                <LogIn className="h-4 w-4" />
                Sign In
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#302A28]/75">
              New to Sajilo Milan?{" "}
              <Link href="/register" className="font-semibold text-[#702C3B] hover:underline">
                Create a free profile
              </Link>
            </p>
          </Card>

          <Card className="border-[#C5A15A]/45 bg-[#FAF6ED] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#702C3B]">
              <Lock className="h-3.5 w-3.5" />
              Demo Accounts (Click to Fill)
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickFill("aashika@example.com", "Member@1234")}
                className="rounded-lg border border-[#EDE3D3] bg-white px-2.5 py-2 text-left hover:border-[#702C3B] cursor-pointer"
              >
                <span className="block font-semibold text-[#702C3B]">Member (Bride)</span>
                <span className="text-[#302A28]/70">aashika@example.com</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("aarav@example.com", "Member@1234")}
                className="rounded-lg border border-[#EDE3D3] bg-white px-2.5 py-2 text-left hover:border-[#702C3B] cursor-pointer"
              >
                <span className="block font-semibold text-[#702C3B]">Member (Elite)</span>
                <span className="text-[#302A28]/70">aarav@example.com</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("admin@sajilomilan.com.np", "Admin@1234")}
                className="rounded-lg border border-[#EDE3D3] bg-white px-2.5 py-2 text-left hover:border-[#702C3B] cursor-pointer"
              >
                <span className="block font-semibold text-[#9B3038]">Super Admin</span>
                <span className="text-[#302A28]/70">admin@sajilomilan.com.np</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill("moderator@sajilomilan.com.np", "Mod@1234")}
                className="rounded-lg border border-[#EDE3D3] bg-white px-2.5 py-2 text-left hover:border-[#702C3B] cursor-pointer"
              >
                <span className="block font-semibold text-[#9B3038]">Moderator</span>
                <span className="text-[#302A28]/70">moderator@sajilomilan.com.np</span>
              </button>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
