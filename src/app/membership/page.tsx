"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DhakaDivider } from "@/components/CulturalMotifs";
import { Badge, Button, Card, Input, Modal, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { Check, CreditCard, Landmark, ShieldCheck, Smartphone } from "lucide-react";

interface PlanItem {
  id: string;
  code: "FREE" | "PREMIUM" | "ELITE";
  name_en: string;
  name_ne: string;
  description_en: string;
  description_ne: string;
  price_npr: number;
  duration_days: number;
  features_json: string;
}

function MembershipContent() {
  const { lang } = useLanguage();
  const { toast } = useToast();
  const router = useRouter();
  const sp = useSearchParams();

  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [bankDetails, setBankDetails] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const [gateway, setGateway] = useState<"esewa" | "khalti" | "bank_transfer">("esewa");
  const [bankRef, setBankRef] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);

  // Sandbox interactive simulator modal state after server initiates payment
  const [gatewaySession, setGatewaySession] = useState<{
    gateway: "esewa" | "khalti";
    transactionUuid: string;
    amountNpr: number;
    signature?: string;
    pidx?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/content?type=all")
      .then((r) => r.json())
      .then((d) => {
        setPlans(d.plans ?? []);
        setBankDetails(d.settings?.bank_transfer_details ?? "");
        const pre = sp.get("plan");
        if (pre) {
          const found = (d.plans ?? []).find((p: PlanItem) => p.code === pre && p.price_npr > 0);
          if (found) setSelectedPlan(found);
        }
      })
      .finally(() => setLoading(false));
  }, [sp]);

  const initiateCheckout = async () => {
    if (!selectedPlan) return;
    setProcessing(true);
    try {
      let receiptStoragePath: string | undefined;
      if (gateway === "bank_transfer") {
        if (!bankRef.trim()) {
          toast({ type: "error", title: "Enter your bank transfer reference / voucher ID." });
          setProcessing(false);
          return;
        }
        if (receiptFile) {
          const fd = new FormData();
          fd.append("file", receiptFile);
          fd.append("folder", "receipts");
          const upRes = await fetch("/api/uploads/document", { method: "POST", body: fd });
          const upData = await upRes.json();
          if (!upRes.ok) {
            toast({ type: "error", title: "Receipt upload failed", description: upData.error });
            setProcessing(false);
            return;
          }
          receiptStoragePath = upData.storagePath;
        }
      }

      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          gateway,
          gatewayRefId: bankRef || undefined,
          receiptStoragePath,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        toast({ type: "error", title: "Sign in required", description: "Please sign in to upgrade your membership." });
        router.push("/login");
        return;
      }
      if (!res.ok) {
        toast({ type: "error", title: "Payment initiation failed", description: data.error });
        return;
      }

      if (gateway === "bank_transfer") {
        setSelectedPlan(null);
        toast({
          type: "success",
          title: "Bank Transfer Submitted",
          description: "Your receipt is pending server/admin verification. Subscription activates once verified.",
        });
        router.push("/dashboard/membership");
        return;
      }

      setGatewaySession({
        gateway,
        transactionUuid: data.transactionUuid,
        amountNpr: data.amountNpr,
        signature: data.esewaPayload?.signature,
        pidx: data.khaltiPayload?.pidx,
      });
      setSelectedPlan(null);
    } finally {
      setProcessing(false);
    }
  };

  const verifyServerPayment = async () => {
    if (!gatewaySession) return;
    setProcessing(true);
    try {
      const endpoint =
        gatewaySession.gateway === "esewa"
          ? "/api/payments/esewa/verify"
          : "/api/payments/khalti/verify";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionUuid: gatewaySession.transactionUuid,
          pidx: gatewaySession.pidx,
          signature: gatewaySession.signature,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Verification failed", description: data.error });
        return;
      }
      setGatewaySession(null);
      toast({
        type: "success",
        title: "Payment Verified & Plan Activated!",
        description: `Reference: ${data.gatewayRefId}`,
      });
      router.push("/dashboard/membership");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-bold text-[#702C3B]">Membership Plans (NPR)</h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#302A28]/75 sm:text-base">
          Transparent pricing in Nepalese Rupees with server-verified eSewa, Khalti, and Bank Transfer checkout.
        </p>
        <DhakaDivider className="mx-auto mt-6 max-w-xs" />
      </div>

      {loading ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      ) : (
        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => {
            const features: string[] = JSON.parse(plan.features_json || "[]");
            const popular = plan.code === "PREMIUM";
            return (
              <Card
                key={plan.id}
                className={`flex flex-col p-8 ${
                  popular ? "border-2 border-[#702C3B] ring-2 ring-[#C5A15A]/35" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                    {plan.code}
                  </span>
                  {popular && <Badge variant="maroon">Recommended</Badge>}
                </div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#702C3B]">
                  {lang === "ne" ? plan.name_ne : plan.name_en}
                </h2>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-serif text-4xl font-bold text-[#302A28]">
                    NPR {plan.price_npr.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#302A28]/65">/ {plan.duration_days} days</span>
                </div>
                <p className="mt-2 text-sm text-[#302A28]/75">
                  {lang === "ne" ? plan.description_ne : plan.description_en}
                </p>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-[#302A28]/85">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#702C3B]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {plan.price_npr === 0 ? (
                    <Button variant="outline" className="w-full" onClick={() => router.push("/register")}>
                      Start Free Account
                    </Button>
                  ) : (
                    <Button
                      variant={popular ? "primary" : "gold"}
                      className="w-full"
                      onClick={() => setSelectedPlan(plan)}
                    >
                      Upgrade to {plan.code}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Checkout Modal */}
      <Modal
        open={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
        title={`Checkout: ${selectedPlan?.name_en ?? ""} (NPR ${selectedPlan?.price_npr.toLocaleString() ?? ""})`}
      >
        <div className="space-y-4">
          <p className="text-xs text-[#302A28]/75">
            Choose a verified Nepal payment method. All upgrades are confirmed server-side.
          </p>
          <div className="grid gap-2.5">
            <button
              type="button"
              onClick={() => setGateway("esewa")}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left cursor-pointer ${
                gateway === "esewa" ? "border-emerald-600 bg-emerald-50/70" : "border-[#EDE3D3]"
              }`}
            >
              <Smartphone className="h-5 w-5 text-emerald-700" />
              <div>
                <p className="text-sm font-semibold">eSewa Digital Wallet</p>
                <p className="text-xs text-[#302A28]/65">Instant HMAC-signed ePay v2 verification</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setGateway("khalti")}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left cursor-pointer ${
                gateway === "khalti" ? "border-purple-700 bg-purple-50/70" : "border-[#EDE3D3]"
              }`}
            >
              <CreditCard className="h-5 w-5 text-purple-700" />
              <div>
                <p className="text-sm font-semibold">Khalti by IME</p>
                <p className="text-xs text-[#302A28]/65">Server lookup verified ePayment v2</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setGateway("bank_transfer")}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-left cursor-pointer ${
                gateway === "bank_transfer" ? "border-[#702C3B] bg-[#FAF6ED]" : "border-[#EDE3D3]"
              }`}
            >
              <Landmark className="h-5 w-5 text-[#702C3B]" />
              <div>
                <p className="text-sm font-semibold">Bank Transfer / ConnectIPS</p>
                <p className="text-xs text-[#302A28]/65">Upload voucher for admin payment verification</p>
              </div>
            </button>
          </div>

          {gateway === "bank_transfer" && (
            <div className="space-y-3 rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-4 text-xs">
              <p className="font-semibold text-[#702C3B]">Bank Account Details</p>
              <p className="text-[#302A28]/80">{bankDetails}</p>
              <Input
                label="Transaction / Voucher Reference *"
                value={bankRef}
                onChange={(e) => setBankRef(e.target.value)}
                placeholder="e.g. NABIL-2026-9981"
              />
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#302A28]/80">
                  Deposit Slip (Optional JPG/PNG/PDF)
                </label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                  className="text-xs"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setSelectedPlan(null)}>Cancel</Button>
            <Button variant="primary" loading={processing} onClick={initiateCheckout}>
              Proceed to Pay
            </Button>
          </div>
        </div>
      </Modal>

      {/* Server-Verified Gateway Completion Modal (Sandbox Simulator / Server Verify Trigger) */}
      <Modal
        open={Boolean(gatewaySession)}
        onClose={() => setGatewaySession(null)}
        title={`${gatewaySession?.gateway === "esewa" ? "eSewa" : "Khalti"} Payment Verification`}
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-[#C5A15A]/45 bg-[#FAF6ED] p-4 space-y-1">
            <p><strong>Transaction UUID:</strong> {gatewaySession?.transactionUuid}</p>
            <p><strong>Amount:</strong> NPR {gatewaySession?.amountNpr.toLocaleString()}</p>
            {gatewaySession?.pidx && <p><strong>Khalti PIDX:</strong> {gatewaySession.pidx}</p>}
          </div>
          <p className="flex items-start gap-2 text-xs text-[#302A28]/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              In sandbox mode, clicking below triggers our server-side verification endpoint (HMAC signature / Khalti lookup) before activating your subscription.
            </span>
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setGatewaySession(null)}>Cancel</Button>
            <Button variant="primary" loading={processing} onClick={verifyServerPayment}>
              Confirm &amp; Verify Server-Side
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function MembershipPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-7xl p-10">Loading plans...</div>}>
          <MembershipContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
