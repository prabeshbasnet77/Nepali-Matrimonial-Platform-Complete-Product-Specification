"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Input, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

interface PaymentRow {
  id: string;
  user_email: string;
  full_name: string | null;
  plan_code: string;
  amount_npr: number;
  gateway: string;
  transaction_uuid: string;
  gateway_ref_id: string | null;
  receipt_storage_path: string | null;
  status: string;
}

interface PlanRow {
  id: string;
  code: string;
  name_en: string;
  price_npr: number;
  duration_days: number;
  monthly_interest_limit: number;
}

export default function AdminPaymentsPage() {
  const { toast } = useToast();
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/payments")
      .then((r) => r.json())
      .then((d) => {
        setPayments(d.payments ?? []);
        setPlans(d.plans ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const actPayment = async (paymentId: string, action: "verify" | "reject" | "refund") => {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, action }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Action denied", description: d.error });
      return;
    }
    toast({ type: "success", title: `Payment ${action} completed` });
    load();
  };

  const updatePlan = async (plan: PlanRow) => {
    const res = await fetch("/api/admin/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId: plan.id,
        priceNpr: plan.price_npr,
        durationDays: plan.duration_days,
        monthlyInterestLimit: plan.monthly_interest_limit,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Permission denied", description: d.error });
      return;
    }
    toast({ type: "success", title: `${plan.code} NPR pricing updated` });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Payment &amp; Plan Management</h1>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <>
            <Card className="p-6">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">
                Configurable Membership Plans (NPR)
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {plans.map((pl, idx) => (
                  <div key={pl.id} className="rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-bold text-[#702C3B]">{pl.name_en}</span>
                      <Badge variant="gold">{pl.code}</Badge>
                    </div>
                    <Input
                      label="Price (NPR)"
                      type="number"
                      value={pl.price_npr}
                      onChange={(e) => {
                        const copy = [...plans];
                        copy[idx] = { ...pl, price_npr: Number(e.target.value) };
                        setPlans(copy);
                      }}
                    />
                    <Input
                      label="Monthly Interest Limit"
                      type="number"
                      value={pl.monthly_interest_limit}
                      onChange={(e) => {
                        const copy = [...plans];
                        copy[idx] = { ...pl, monthly_interest_limit: Number(e.target.value) };
                        setPlans(copy);
                      }}
                    />
                    <Button size="sm" variant="primary" className="w-full" onClick={() => updatePlan(pl)}>
                      Save NPR Plan
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="overflow-x-auto p-6">
              <h2 className="mb-4 font-serif text-xl font-bold text-[#702C3B]">Transactions &amp; Manual Verification</h2>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EDE3D3] text-xs uppercase text-[#302A28]/60">
                    <th className="py-2">Member</th>
                    <th className="py-2">Plan &amp; Amount</th>
                    <th className="py-2">Gateway / Ref</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-[#EDE3D3]/60">
                      <td className="py-3">
                        <p className="font-semibold">{p.full_name ?? p.user_email}</p>
                        <p className="font-mono text-[11px] text-[#302A28]/60">{p.transaction_uuid}</p>
                      </td>
                      <td className="py-3">
                        <span className="font-semibold">{p.plan_code}</span> • NPR {p.amount_npr.toLocaleString()}
                      </td>
                      <td className="py-3 text-xs">
                        <span className="uppercase font-semibold">{p.gateway}</span>
                        {p.gateway_ref_id && <span className="block">{p.gateway_ref_id}</span>}
                        {p.receipt_storage_path && (
                          <a
                            href={`/api/files/private?path=${encodeURIComponent(p.receipt_storage_path)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#702C3B] underline"
                          >
                            View Receipt
                          </a>
                        )}
                      </td>
                      <td className="py-3">
                        <Badge variant={p.status === "verified" ? "verified" : p.status === "pending_verification" ? "warning" : "danger"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {p.status === "pending_verification" && (
                            <>
                              <Button size="sm" variant="primary" onClick={() => actPayment(p.id, "verify")}>Verify</Button>
                              <Button size="sm" variant="outline" onClick={() => actPayment(p.id, "reject")}>Reject</Button>
                            </>
                          )}
                          {p.status === "verified" && (
                            <Button size="sm" variant="danger" onClick={() => actPayment(p.id, "refund")}>Refund</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </>
        )}
      </div>
    </AdminShell>
  );
}
