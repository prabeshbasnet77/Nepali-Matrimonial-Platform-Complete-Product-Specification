"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button, Card, Input } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [sandboxCode, setSandboxCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Request failed", description: data.error });
        return;
      }
      if (data.sandboxResetOtp) setSandboxCode(data.sandboxResetOtp);
      toast({ type: "success", title: "Recovery OTP Issued", description: data.message });
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, code, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Reset failed", description: data.error });
        return;
      }
      toast({ type: "success", title: "Password Updated", description: "You can now sign in." });
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8">
          <div className="text-center">
            <div className="mx-auto inline-flex rounded-full bg-[#FAF6ED] p-3 text-[#702C3B]">
              <KeyRound className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-serif text-3xl font-bold text-[#702C3B]">Password Recovery</h1>
            <p className="mt-1 text-sm text-[#302A28]/70">
              {step === 1
                ? "Enter your registered email or phone number to receive a 6-digit recovery OTP."
                : "Enter the 6-digit OTP and choose a new password."}
            </p>
          </div>

          {sandboxCode && (
            <div className="mt-4 rounded-xl border border-[#C5A15A] bg-[#FAF6ED] p-3 text-xs text-[#702C3B]">
              <strong>Sandbox Preview OTP:</strong> <code className="font-bold">{sandboxCode}</code>
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={requestOtp} className="mt-6 space-y-4">
              <Input
                label="Email or Phone Number"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or 9841XXXXXX"
              />
              <Button type="submit" variant="primary" className="w-full" loading={loading}>
                Send Recovery OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={resetPassword} className="mt-6 space-y-4">
              <Input
                label="6-Digit OTP"
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
              />
              <Input
                label="New Password (8+ characters)"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Button type="submit" variant="primary" className="w-full" loading={loading}>
                Reset Password
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-[#302A28]/70">
            Remembered your password?{" "}
            <Link href="/login" className="font-semibold text-[#702C3B] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
