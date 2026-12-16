"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Input, Modal, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Check, Eye, FileQuestion, X } from "lucide-react";

interface VerificationRow {
  id: string;
  profile_id: string;
  full_name: string;
  profile_code: string;
  city: string;
  province: string;
  document_type: string;
  document_number_masked: string;
  document_storage_path: string;
  status: string;
  reviewer_notes: string | null;
  created_at: string;
}

export default function AdminVerificationsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<VerificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState<VerificationRow | null>(null);
  const [notes, setNotes] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/verifications")
      .then((r) => r.json())
      .then((d) => setRows(d.verifications ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (verificationId: string, decision: "approved" | "rejected" | "needs_more_info") => {
    const res = await fetch("/api/admin/verifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationId, decision, notes }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Permission denied", description: d.error });
      return;
    }
    setNotes("");
    setPreviewDoc(null);
    toast({ type: "success", title: `Verification marked as ${decision}` });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Profile Verification Queue</h1>
        <p className="text-sm text-[#302A28]/70">
          Privately inspect Citizenship, Passport, and National ID submissions. Every decision writes to the audit trail.
        </p>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <div className="space-y-4">
            {rows.map((r) => (
              <Card key={r.id} className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-lg font-bold text-[#302A28]">{r.full_name}</span>
                    <Badge variant={r.status === "approved" ? "verified" : r.status === "pending" ? "warning" : "danger"}>
                      {r.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#302A28]/70 mt-1">
                    {r.profile_code} • {r.city}, {r.province} • Document: <strong className="uppercase">{r.document_type}</strong> ({r.document_number_masked})
                  </p>
                  {r.reviewer_notes && (
                    <p className="mt-1 text-xs text-[#702C3B]">Note: {r.reviewer_notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPreviewDoc(r)}>
                    <Eye className="h-4 w-4" /> Inspect Document
                  </Button>
                  {r.status === "pending" && (
                    <>
                      <Button size="sm" variant="primary" onClick={() => decide(r.id, "approved")}>
                        <Check className="h-4 w-4" /> Approve
                      </Button>
                      <Button size="sm" variant="gold" onClick={() => decide(r.id, "needs_more_info")}>
                        <FileQuestion className="h-4 w-4" /> Request Info
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => decide(r.id, "rejected")}>
                        <X className="h-4 w-4" /> Reject
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={`Inspect Private ID: ${previewDoc?.full_name ?? ""}`}>
        {previewDoc && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-2">
              <img
                src={`/api/files/private?path=${encodeURIComponent(previewDoc.document_storage_path)}`}
                alt="Private ID Document"
                className="max-h-80 w-full object-contain"
              />
            </div>
            <Input
              label="Reviewer Notes (Optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Reason for rejection or additional document request..."
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="primary" onClick={() => decide(previewDoc.id, "approved")}>Approve</Button>
              <Button size="sm" variant="gold" onClick={() => decide(previewDoc.id, "needs_more_info")}>Request More Docs</Button>
              <Button size="sm" variant="danger" onClick={() => decide(previewDoc.id, "rejected")}>Reject</Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
