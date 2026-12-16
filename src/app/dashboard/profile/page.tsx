"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, Input, Select, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { formatHeightCm } from "@/lib/nepal-data";
import { BadgeCheck, ShieldCheck, Upload } from "lucide-react";

export default function MyProfilePage() {
  const { toast } = useToast();
  const [data, setData] = useState<{
    profile: Record<string, unknown>;
    family: Record<string, unknown>;
    education: Record<string, unknown>;
    career: Record<string, unknown>;
    preferences: Record<string, unknown>;
    photos: Array<{ id: string; photo_url: string; is_primary: boolean }>;
    verification: {
      id: string;
      document_type: string;
      document_number_masked: string;
      status: string;
      reviewer_notes: string | null;
    } | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [docType, setDocType] = useState("citizenship");
  const [docNumber, setDocNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submittingVer, setSubmittingVer] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/member/profile")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile || !docNumber.trim()) {
      toast({ type: "error", title: "Document file and ID number required." });
      return;
    }
    setSubmittingVer(true);
    try {
      const fd = new FormData();
      fd.append("file", docFile);
      fd.append("folder", "verifications");
      const upRes = await fetch("/api/uploads/document", { method: "POST", body: fd });
      const upJson = await upRes.json();
      if (!upRes.ok) {
        toast({ type: "error", title: "Upload failed", description: upJson.error });
        return;
      }

      const res = await fetch("/api/member/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType: docType,
          documentNumberMasked: docNumber,
          documentStoragePath: upJson.storagePath,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Submission failed", description: json.error });
        return;
      }
      toast({
        type: "success",
        title: "Verification Submitted",
        description: "Your ID is stored privately and queued for moderator review.",
      });
      setDocNumber("");
      setDocFile(null);
      load();
    } finally {
      setSubmittingVer(false);
    }
  };

  const p = data?.profile;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">My Profile &amp; Verification</h1>
          <Link href="/dashboard/edit-profile">
            <Button variant="primary">Edit Profile Details</Button>
          </Link>
        </div>

        {loading || !p ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-5">
              <div className="flex items-center gap-4">
                <img
                  src={data.photos[0]?.photo_url || "/images/profiles/female-1.jpg"}
                  alt={String(p.full_name)}
                  className="h-24 w-24 rounded-2xl object-cover border border-[#EDE3D3]"
                />
                <div>
                  <Badge variant={p.verification_status === "verified" ? "verified" : "warning"}>
                    <BadgeCheck className="h-3.5 w-3.5" /> {String(p.verification_status)}
                  </Badge>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#302A28]">
                    {String(p.full_name)}
                  </h2>
                  <p className="text-xs text-[#702C3B] font-semibold">
                    {String(p.profile_code)} • {formatHeightCm(Number(p.height_cm ?? 165))}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-sm text-[#302A28]/85 border-t border-[#EDE3D3] pt-4">
                <p><strong>Location:</strong> {String(p.city)}, {String(p.district)}, {String(p.province)}</p>
                <p><strong>Religion / Community:</strong> {String(p.religion ?? "—")} / {String(p.community ?? "—")}</p>
                <p><strong>Education:</strong> {String(data.education?.highest_degree ?? "—")}</p>
                <p><strong>Profession:</strong> {String(data.career?.profession ?? "—")}</p>
                <p><strong>Family:</strong> {String(data.family?.family_type ?? "—")} ({String(data.family?.family_values ?? "—")})</p>
              </div>
              {Boolean(p.bio) && (
                <p className="mt-4 rounded-xl bg-[#FAF6ED] p-4 text-xs leading-relaxed text-[#302A28]/80">
                  {String(p.bio)}
                </p>
              )}
            </Card>

            <Card className="p-6 lg:col-span-7">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#702C3B]" />
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">
                  Government ID Verification
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#302A28]/75">
                Verification documents are stored privately outside public directories and reviewed exclusively by authorized moderators.
              </p>

              {data.verification && (
                <div className="mt-4 rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-4 text-sm">
                  <p>
                    <strong>Latest Submission:</strong> {data.verification.document_type.toUpperCase()} ({data.verification.document_number_masked})
                  </p>
                  <p className="mt-1">
                    <strong>Status:</strong> <Badge variant="gold">{data.verification.status}</Badge>
                  </p>
                  {data.verification.reviewer_notes && (
                    <p className="mt-2 text-xs text-[#9B3038]">
                      Reviewer Note: {data.verification.reviewer_notes}
                    </p>
                  )}
                </div>
              )}

              <form onSubmit={submitVerification} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Document Type" value={docType} onChange={(e) => setDocType(e.target.value)}>
                    <option value="citizenship">Nepali Citizenship (नागरिकता)</option>
                    <option value="passport">Passport</option>
                    <option value="national_id">National ID (राष्ट्रिय परिचयपत्र)</option>
                    <option value="driving_license">Driving License</option>
                  </Select>
                  <Input
                    label="Masked / Document No."
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="e.g. 27-01-75-***42"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-[#302A28]/80">
                    Upload Clear Document Scan (JPG, PNG, PDF up to 5MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm"
                  />
                </div>
                <Button type="submit" variant="primary" loading={submittingVer}>
                  <Upload className="h-4 w-4" /> Submit for Verification
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
