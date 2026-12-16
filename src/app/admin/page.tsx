"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Skeleton } from "@/components/ui";
import { BadgeCheck, CreditCard, Flag, Users } from "lucide-react";

interface OverviewResponse {
  kpis: {
    totalUsers: number;
    activeMembers: number;
    newRegistrations30d: number;
    verifiedProfiles: number;
    pendingVerifications: number;
    totalRevenueNpr: number;
    openReports: number;
    pendingPayments: number;
  };
  subscriptionStats: Array<{ code: string; count: number }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Admin Overview</h1>

        {loading || !data ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <Card className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#302A28]/60">
                  <span>Registered Users</span>
                  <Users className="h-4 w-4 text-[#702C3B]" />
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-[#302A28]">{data.kpis.totalUsers}</p>
                <p className="mt-1 text-xs text-[#302A28]/70">
                  {data.kpis.activeMembers} active members • {data.kpis.newRegistrations30d} new (30d)
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#302A28]/60">
                  <span>Verified Profiles</span>
                  <BadgeCheck className="h-4 w-4 text-emerald-700" />
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-emerald-800">{data.kpis.verifiedProfiles}</p>
                <p className="mt-1 text-xs text-[#9B3038] font-medium">
                  {data.kpis.pendingVerifications} pending verification review
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#302A28]/60">
                  <span>Total Revenue (NPR)</span>
                  <CreditCard className="h-4 w-4 text-[#C5A15A]" />
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-[#702C3B]">
                  NPR {data.kpis.totalRevenueNpr.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  {data.kpis.pendingPayments} bank transfer(s) awaiting review
                </p>
              </Card>

              <Card className="p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[#302A28]/60">
                  <span>Moderation Queue</span>
                  <Flag className="h-4 w-4 text-[#9B3038]" />
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-[#9B3038]">{data.kpis.openReports}</p>
                <p className="mt-1 text-xs text-[#302A28]/70">Open safety reports</p>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Active Subscription Breakdown</h2>
                <div className="mt-4 space-y-3">
                  {data.subscriptionStats.map((s) => (
                    <div key={s.code} className="flex items-center justify-between rounded-xl bg-[#FAF6ED] px-4 py-3 text-sm">
                      <Badge variant={s.code === "ELITE" ? "gold" : s.code === "PREMIUM" ? "maroon" : "default"}>
                        {s.code}
                      </Badge>
                      <span className="font-serif text-lg font-bold text-[#302A28]">{s.count} members</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Pending Action Queues</h2>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-[#EDE3D3] px-4 py-3">
                    <span className="text-sm font-medium">ID Verification Requests ({data.kpis.pendingVerifications})</span>
                    <Link href="/admin/verifications"><Button size="sm">Review Queue</Button></Link>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#EDE3D3] px-4 py-3">
                    <span className="text-sm font-medium">Bank Transfer Approvals ({data.kpis.pendingPayments})</span>
                    <Link href="/admin/payments"><Button size="sm" variant="gold">Verify Payments</Button></Link>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#EDE3D3] px-4 py-3">
                    <span className="text-sm font-medium">Reported Accounts ({data.kpis.openReports})</span>
                    <Link href="/admin/moderation"><Button size="sm" variant="outline">Moderate</Button></Link>
                  </div>
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
