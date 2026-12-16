"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge, Button, Card, Modal, Select, Skeleton, Textarea } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { formatHeightCm } from "@/lib/nepal-data";
import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Flag,
  GraduationCap,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";

interface ProfileDetailPayload {
  profile: {
    id: string;
    userId: string;
    profileCode: string;
    createdFor: string;
    fullName: string;
    gender: string;
    age: number;
    maritalStatus: string;
    heightCm: number;
    religion: string | null;
    community: string | null;
    motherTongue: string;
    province: string;
    district: string;
    city: string;
    country: string;
    bio: string | null;
    hobbies: string | null;
    diet: string | null;
    smoking: string | null;
    drinking: string | null;
    verificationStatus: string;
    viewsCount: number;
    photosLocked: boolean;
    photos: Array<{ id: string; photo_url: string; is_primary: boolean }>;
    education: Record<string, string | number | null> | null;
    career: Record<string, string | boolean | null> | null;
    family: Record<string, string | number | null> | null;
    partnerPreferences: Record<string, string | number | null> | null;
    contactInfo: { email: string; phone: string | null } | null;
    compatibilityScore: number;
    compatibilityReasons: string[];
  };
  viewerState: {
    isOwner: boolean;
    isShortlisted: boolean;
    interest: { id: string; status: string; sender_profile_id: string } | null;
  };
}

export default function ProfileDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState<ProfileDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [interestModal, setInterestModal] = useState(false);
  const [interestMsg, setInterestMsg] = useState(
    "Namaste! We appreciated your profile and family values and would love to connect respectfully."
  );
  const [reportModal, setReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Inaccurate profile details");
  const [reportDetails, setReportDetails] = useState("");
  const [busy, setBusy] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/profiles/${id}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Profile unavailable");
        return;
      }
      setData(json);
    } catch {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const toggleShortlist = async () => {
    if (!data) return;
    const res = await fetch("/api/member/shortlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetProfileId: data.profile.id }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Sign in required", description: json.error });
      return;
    }
    toast({ type: "success", title: json.shortlisted ? "Shortlisted" : "Removed from shortlist" });
    loadProfile();
  };

  const sendInterest = async () => {
    if (!data) return;
    setBusy(true);
    try {
      const res = await fetch("/api/member/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverProfileId: data.profile.id, message: interestMsg }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could not send interest", description: json.error });
        return;
      }
      setInterestModal(false);
      toast({ type: "success", title: "Interest Request Sent" });
      loadProfile();
    } finally {
      setBusy(false);
    }
  };

  const updateInterest = async (action: "accept" | "reject" | "withdraw") => {
    if (!data?.viewerState.interest) return;
    setBusy(true);
    try {
      const res = await fetch("/api/member/interests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interestId: data.viewerState.interest.id, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Action failed", description: json.error });
        return;
      }
      toast({ type: "success", title: `Interest ${action}ed` });
      loadProfile();
    } finally {
      setBusy(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const res = await fetch("/api/member/safety", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "report",
        targetProfileId: data.profile.id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Report failed", description: json.error });
      return;
    }
    setReportModal(false);
    toast({ type: "success", title: "Report Submitted", description: "Moderators will review this promptly." });
  };

  const handleBlock = async () => {
    if (!data) return;
    const res = await fetch("/api/member/safety", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "block", targetUserId: data.profile.userId }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Could not block user", description: json.error });
      return;
    }
    toast({ type: "success", title: "Member Blocked" });
    router.push("/search");
  };

  const p = data?.profile;
  const interest = data?.viewerState.interest;
  const isAccepted = interest?.status === "accepted";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <Skeleton className="h-96 w-full" />
          ) : error || !p ? (
            <Card className="p-10 text-center">
              <h1 className="font-serif text-2xl font-bold text-[#702C3B]">{error ?? "Not found"}</h1>
              <Link href="/search" className="mt-4 inline-block">
                <Button variant="primary">Back to Search</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Photo & Quick Actions */}
              <div className="space-y-4 lg:col-span-4">
                <Card className="overflow-hidden">
                  <div className="aspect-[4/4.6] bg-[#EDE3D3]">
                    {p.photosLocked || p.photos.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#702C3B]">
                        <Lock className="mb-2 h-10 w-10" />
                        <p className="text-sm font-medium">
                          {p.photosLocked
                            ? "Photos protected by member privacy settings"
                            : "No photographs uploaded yet"}
                        </p>
                      </div>
                    ) : (
                      <img
                        src={p.photos[0].photo_url}
                        alt={p.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A15A]">
                        {p.profileCode}
                      </span>
                      <Badge variant="gold">
                        <Sparkles className="h-3 w-3" /> {p.compatibilityScore}% Match
                      </Badge>
                    </div>

                    {!data.viewerState.isOwner && (
                      <div className="space-y-2 pt-2">
                        {!interest ? (
                          <Button className="w-full" onClick={() => setInterestModal(true)}>
                            <Heart className="h-4 w-4" /> Send Interest
                          </Button>
                        ) : isAccepted ? (
                          <Link href="/dashboard/messages" className="block">
                            <Button variant="gold" className="w-full">
                              <MessageCircle className="h-4 w-4" /> Open Conversation
                            </Button>
                          </Link>
                        ) : interest.sender_profile_id === p.id && interest.status === "pending" ? (
                          <div className="flex gap-2">
                            <Button className="flex-1" loading={busy} onClick={() => updateInterest("accept")}>
                              Accept
                            </Button>
                            <Button variant="outline" className="flex-1" loading={busy} onClick={() => updateInterest("reject")}>
                              Decline
                            </Button>
                          </div>
                        ) : interest.status === "pending" ? (
                          <Button variant="outline" className="w-full" loading={busy} onClick={() => updateInterest("withdraw")}>
                            Withdraw Pending Interest
                          </Button>
                        ) : (
                          <Badge variant="default" className="w-full justify-center py-2 capitalize">
                            Interest Status: {interest.status}
                          </Badge>
                        )}

                        <Button variant="outline" className="w-full" onClick={toggleShortlist}>
                          <Bookmark className="h-4 w-4" fill={data.viewerState.isShortlisted ? "currentColor" : "none"} />
                          {data.viewerState.isShortlisted ? "Shortlisted" : "Shortlist Profile"}
                        </Button>

                        <div className="flex gap-2 pt-2">
                          <Button variant="ghost" size="sm" className="flex-1 text-xs" onClick={() => setReportModal(true)}>
                            <Flag className="h-3.5 w-3.5" /> Report
                          </Button>
                          <Button variant="ghost" size="sm" className="flex-1 text-xs text-[#9B3038]" onClick={handleBlock}>
                            <ShieldAlert className="h-3.5 w-3.5" /> Block
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Contact Privacy Card */}
                <Card className="p-5">
                  <h3 className="font-serif text-base font-bold text-[#702C3B]">Contact Information</h3>
                  {p.contactInfo ? (
                    <div className="mt-3 space-y-1.5 text-sm">
                      <p><strong>Phone:</strong> {p.contactInfo.phone ?? "Not provided"}</p>
                      <p><strong>Email:</strong> {p.contactInfo.email}</p>
                    </div>
                  ) : (
                    <div className="mt-2 flex items-start gap-2 text-xs text-[#302A28]/75">
                      <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15A]" />
                      <span>
                        Private contact details are protected and revealed only after mutual interest acceptance &amp; member permission.
                      </span>
                    </div>
                  )}
                </Card>
              </div>

              {/* Right Details */}
              <div className="space-y-6 lg:col-span-8">
                <Card className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    {p.verificationStatus === "verified" && (
                      <Badge variant="verified">
                        <BadgeCheck className="h-3.5 w-3.5" /> Government ID Verified
                      </Badge>
                    )}
                    <Badge variant="default" className="capitalize">
                      Managed by {p.createdFor}
                    </Badge>
                  </div>

                  <h1 className="mt-3 font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                    {p.fullName}
                  </h1>
                  <p className="mt-1 text-sm text-[#302A28]/75">
                    {p.age} Years • {formatHeightCm(p.heightCm)} • {p.maritalStatus.replace("_", " ")} • {p.religion} {p.community ? `(${p.community})` : ""}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#302A28]/85">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#C5A15A]" />
                      {p.city}, {p.district}, {p.province}
                    </span>
                    {p.career?.profession && (
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="h-4 w-4 text-[#C5A15A]" />
                        {String(p.career.profession)}
                      </span>
                    )}
                    {p.education?.highest_degree && (
                      <span className="flex items-center gap-1.5">
                        <GraduationCap className="h-4 w-4 text-[#C5A15A]" />
                        {String(p.education.highest_degree)}
                      </span>
                    )}
                  </div>

                  {p.bio && (
                    <div className="mt-6 border-t border-[#EDE3D3] pt-5">
                      <h2 className="font-serif text-lg font-bold text-[#302A28]">About</h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#302A28]/85">{p.bio}</p>
                    </div>
                  )}

                  {p.compatibilityReasons?.length > 0 && (
                    <div className="mt-5 rounded-xl bg-[#FAF6ED] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#702C3B]">
                        Why You Match
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {p.compatibilityReasons.map((r) => (
                          <Badge key={r} variant="gold">{r}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>

                <div className="grid gap-6 md:grid-cols-2">
                  <Card className="p-6">
                    <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#702C3B]">
                      <GraduationCap className="h-5 w-5" /> Education &amp; Career
                    </h2>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Degree</dt>
                        <dd className="font-medium text-right">{String(p.education?.highest_degree ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Field</dt>
                        <dd className="font-medium text-right">{String(p.education?.field_of_study ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Institution</dt>
                        <dd className="font-medium text-right">{String(p.education?.institution ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Profession</dt>
                        <dd className="font-medium text-right">{String(p.career?.profession ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Income</dt>
                        <dd className="font-medium text-right">{String(p.career?.annual_income_npr ?? "Undisclosed")}</dd>
                      </div>
                    </dl>
                  </Card>

                  <Card className="p-6">
                    <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#702C3B]">
                      <Users className="h-5 w-5" /> Family &amp; Lifestyle
                    </h2>
                    <dl className="mt-4 space-y-2.5 text-sm">
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Family Type</dt>
                        <dd className="font-medium capitalize">{String(p.family?.family_type ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Family Values</dt>
                        <dd className="font-medium capitalize">{String(p.family?.family_values ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Father&apos;s Occupation</dt>
                        <dd className="font-medium text-right">{String(p.family?.father_occupation ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Mother&apos;s Occupation</dt>
                        <dd className="font-medium text-right">{String(p.family?.mother_occupation ?? "—")}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-[#302A28]/65">Diet / Habits</dt>
                        <dd className="font-medium capitalize">{p.diet?.replace("_", " ") ?? "—"}</dd>
                      </div>
                    </dl>
                  </Card>
                </div>

                {p.partnerPreferences && (
                  <Card className="p-6">
                    <h2 className="font-serif text-xl font-bold text-[#702C3B]">Partner Preferences</h2>
                    <div className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                      <div>
                        <span className="text-xs text-[#302A28]/60">Preferred Age</span>
                        <p className="font-medium">
                          {String(p.partnerPreferences.min_age)} – {String(p.partnerPreferences.max_age)} years
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-[#302A28]/60">Preferred Province</span>
                        <p className="font-medium capitalize">{String(p.partnerPreferences.preferred_province ?? "Any")}</p>
                      </div>
                      <div>
                        <span className="text-xs text-[#302A28]/60">Mother Tongue</span>
                        <p className="font-medium">{p.motherTongue}</p>
                      </div>
                    </div>
                    {p.partnerPreferences.partner_expectations && (
                      <p className="mt-4 text-sm text-[#302A28]/80">
                        {String(p.partnerPreferences.partner_expectations)}
                      </p>
                    )}
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />

      <Modal open={interestModal} onClose={() => setInterestModal(false)} title="Send Matrimonial Interest">
        <div className="space-y-4">
          <p className="text-sm text-[#302A28]/80">
            Include a respectful introduction for {p?.fullName} and their family.
          </p>
          <Textarea
            label="Introductory Message"
            rows={4}
            value={interestMsg}
            onChange={(e) => setInterestMsg(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setInterestModal(false)}>Cancel</Button>
            <Button variant="primary" loading={busy} onClick={sendInterest}>
              Send Interest
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={reportModal} onClose={() => setReportModal(false)} title="Report Profile">
        <form onSubmit={handleReport} className="space-y-4">
          <Select label="Reason" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
            <option>Inaccurate profile details</option>
            <option>Suspected fake or fraudulent account</option>
            <option>Inappropriate photograph or text</option>
            <option>Harassment or spam</option>
          </Select>
          <Textarea
            label="Additional Context"
            rows={3}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Describe the concern..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setReportModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit">Submit Report</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
