"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

interface ReportRow {
  id: string;
  reported_name: string;
  reported_code: string;
  reporter_email: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminModerationPage() {
  const { toast } = useToast();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/moderation")
      .then((r) => r.json())
      .then((d) => {
        setReports(d.reports ?? []);
        setInquiries(d.inquiries ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const actReport = async (reportId: string, status: string, suspendAccount = false) => {
    const res = await fetch("/api/admin/moderation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status, suspendAccount }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Action denied", description: d.error });
      return;
    }
    toast({ type: "success", title: "Report updated" });
    load();
  };

  const resolveInquiry = async (inquiryId: string) => {
    const res = await fetch("/api/admin/moderation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId, status: "resolved" }),
    });
    if (res.ok) {
      toast({ type: "success", title: "Inquiry marked resolved" });
      load();
    }
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Moderation &amp; Support Queue</h1>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <>
            <section className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#302A28]">Reported Profiles</h2>
              {reports.map((r) => (
                <Card key={r.id} className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif font-bold text-[#702C3B]">
                        {r.reported_name} ({r.reported_code})
                      </span>
                      <Badge variant={r.status === "open" ? "danger" : "verified"}>{r.status}</Badge>
                    </div>
                    <p className="text-sm font-medium mt-1">{r.reason}</p>
                    {r.details && <p className="text-xs text-[#302A28]/75 mt-1">{r.details}</p>}
                    <p className="text-[11px] text-[#302A28]/55 mt-1">Reported by {r.reporter_email}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => actReport(r.id, "dismissed")}>Dismiss</Button>
                    <Button size="sm" variant="primary" onClick={() => actReport(r.id, "resolved")}>Resolve</Button>
                    <Button size="sm" variant="danger" onClick={() => actReport(r.id, "resolved", true)}>
                      Suspend Profile
                    </Button>
                  </div>
                </Card>
              ))}
            </section>

            <section className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#302A28]">Contact Inquiries</h2>
              {inquiries.length === 0 ? (
                <Card className="p-6 text-sm text-[#302A28]/70">No contact inquiries submitted yet.</Card>
              ) : (
                inquiries.map((inq) => (
                  <Card key={inq.id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{inq.subject}</span>
                        <Badge variant={inq.status === "resolved" ? "verified" : "gold"}>{inq.status}</Badge>
                      </div>
                      <p className="text-xs text-[#302A28]/70">{inq.name} ({inq.email})</p>
                      <p className="mt-1 text-sm text-[#302A28]/85">{inq.message}</p>
                    </div>
                    {inq.status !== "resolved" && (
                      <Button size="sm" variant="outline" onClick={() => resolveInquiry(inq.id)}>
                        Mark Resolved
                      </Button>
                    )}
                  </Card>
                ))
              )}
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
