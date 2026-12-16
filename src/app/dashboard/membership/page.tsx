"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, Skeleton } from "@/components/ui";
import { Crown } from "lucide-react";

export default function DashboardMembershipPage() {
  const [data, setData] = useState<{
    subscriptions: Array<{ id: string; code: string; name_en: string; status: string; expires_at: string; price_npr: number }>;
    payments: Array<{ id: string; plan_code: string; amount_npr: number; gateway: string; transaction_uuid: string; status: string; created_at: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/settings")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Membership &amp; Billing</h1>
          <Link href="/membership">
            <Button variant="gold">
              <Crown className="h-4 w-4" /> Upgrade / Renew Plan
            </Button>
          </Link>
        </div>

        {loading || !data ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Subscription History</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EDE3D3] text-xs uppercase text-[#302A28]/60">
                      <th className="py-2">Plan</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Price (NPR)</th>
                      <th className="py-2">Valid Until</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.subscriptions.map((s) => (
                      <tr key={s.id} className="border-b border-[#EDE3D3]/60">
                        <td className="py-3 font-semibold">{s.name_en} ({s.code})</td>
                        <td className="py-3"><Badge variant={s.status === "active" ? "verified" : "default"}>{s.status}</Badge></td>
                        <td className="py-3">NPR {s.price_npr.toLocaleString()}</td>
                        <td className="py-3">{new Date(s.expires_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Payment Transactions</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EDE3D3] text-xs uppercase text-[#302A28]/60">
                      <th className="py-2">Transaction ID</th>
                      <th className="py-2">Plan</th>
                      <th className="py-2">Gateway</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.payments.length === 0 ? (
                      <tr><td colSpan={5} className="py-4 text-center text-[#302A28]/60">No payment transactions yet.</td></tr>
                    ) : (
                      data.payments.map((p) => (
                        <tr key={p.id} className="border-b border-[#EDE3D3]/60">
                          <td className="py-3 font-mono text-xs">{p.transaction_uuid}</td>
                          <td className="py-3">{p.plan_code}</td>
                          <td className="py-3 uppercase text-xs">{p.gateway}</td>
                          <td className="py-3">NPR {p.amount_npr.toLocaleString()}</td>
                          <td className="py-3">
                            <Badge variant={p.status === "verified" ? "verified" : p.status === "pending_verification" ? "warning" : "danger"}>
                              {p.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
