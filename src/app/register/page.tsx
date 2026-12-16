"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import {
  COMMUNITIES,
  EDUCATION_LEVELS,
  INCOME_RANGES_NPR,
  MOTHER_TONGUES,
  NEPAL_PROVINCES,
  PROFESSIONS,
  RELIGIONS,
} from "@/lib/nepal-data";
import { CheckCircle2, ChevronLeft, ChevronRight, Save, ShieldCheck, Upload } from "lucide-react";

const STEPS = [
  "Account & Created For",
  "Personal Details",
  "Nepali Location",
  "Education & Career",
  "Family & Preferences",
  "Photo & Verification",
];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Verification preview after account creation
  const [registered, setRegistered] = useState<{
    profileCode: string;
    otpPreview?: string;
    emailToken?: string;
  } | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const [form, setForm] = useState({
    createdFor: "self",
    email: "",
    phone: "",
    password: "",
    fullName: "",
    gender: "female",
    dateOfBirth: "1999-05-15",
    maritalStatus: "never_married",
    heightCm: 163,
    religion: "Hindu",
    community: "Brahmin (Bahun)",
    motherTongue: "Nepali",
    province: "Bagmati",
    district: "Kathmandu",
    city: "",
    highestDegree: "Bachelor's Degree",
    fieldOfStudy: "",
    institution: "",
    employmentSector: "private",
    profession: "Software Engineer / IT",
    annualIncomeNpr: "Prefer not to disclose",
    familyType: "nuclear",
    familyValues: "moderate",
    fatherOccupation: "",
    motherOccupation: "",
    bio: "",
    preferredMinAge: 23,
    preferredMaxAge: 33,
    preferredProvince: "any",
    partnerExpectations: "",
    photoUrl: "",
  });

  const activeProvince = NEPAL_PROVINCES.find((p) => p.name === form.province) ?? NEPAL_PROVINCES[2];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads/photo", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Upload failed", description: data.error });
        return;
      }
      setForm((prev) => ({ ...prev, photoUrl: data.url }));
      toast({ type: "success", title: "Photograph uploaded" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const submitRegistration = async (isDraft: boolean) => {
    if (!form.email || !form.phone || !form.password || !form.fullName || !form.city) {
      toast({
        type: "error",
        title: "Missing required fields",
        description: "Please fill email, mobile number, password, full name, and city before saving.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          heightCm: Number(form.heightCm),
          preferredMinAge: Number(form.preferredMinAge),
          preferredMaxAge: Number(form.preferredMaxAge),
          isDraft,
          registrationStep: step,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Registration error", description: data.error });
        return;
      }

      toast({
        type: "success",
        title: isDraft ? "Draft Saved" : "Profile Created!",
        description: isDraft
          ? "Your incomplete profile is saved. You can finish it anytime from Edit Profile."
          : `Welcome to Sajilo Milan! Profile code: ${data.profileCode}`,
      });

      setRegistered({
        profileCode: data.profileCode,
        otpPreview: data.sandboxPreview?.otpCode,
        emailToken: data.sandboxPreview?.emailVerifyToken,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: form.phone, code: otpInput }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "OTP Failed", description: data.error });
      return;
    }
    setOtpVerified(true);
    toast({ type: "success", title: "Mobile number verified!" });
  };

  const handleVerifyEmail = async () => {
    if (!registered?.emailToken) return;
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: registered.emailToken }),
    });
    if (res.ok) {
      setEmailVerified(true);
      toast({ type: "success", title: "Email verified!" });
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
              Create Your Matrimonial Profile
            </h1>
            <p className="mt-2 text-sm text-[#302A28]/75">
              For yourself or on behalf of a family member. Save incomplete steps anytime.
            </p>
          </div>

          {registered ? (
            <Card className="mt-8 p-8">
              <div className="text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                <h2 className="mt-3 font-serif text-2xl font-bold text-[#702C3B]">
                  Profile Created ({registered.profileCode})
                </h2>
                <p className="mt-1 text-sm text-[#302A28]/75">
                  Verify your mobile OTP and email below to unlock full member trust features.
                </p>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-5">
                  <h3 className="font-serif text-lg font-bold text-[#302A28]">1. Mobile OTP Verification</h3>
                  {registered.otpPreview && (
                    <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs text-[#702C3B]">
                      Sandbox OTP Code: <strong className="font-mono text-sm">{registered.otpPreview}</strong>
                    </p>
                  )}
                  {otpVerified ? (
                    <Badge variant="verified" className="mt-3">Mobile Verified</Badge>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <Input
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder="6-digit OTP"
                        maxLength={6}
                      />
                      <Button variant="primary" onClick={handleVerifyOtp}>Verify</Button>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] p-5">
                  <h3 className="font-serif text-lg font-bold text-[#302A28]">2. Email Verification</h3>
                  <p className="mt-1 text-xs text-[#302A28]/70">
                    Confirm <strong>{form.email}</strong> for recovery and alerts.
                  </p>
                  {emailVerified ? (
                    <Badge variant="verified" className="mt-3">Email Verified</Badge>
                  ) : (
                    <Button variant="gold" className="mt-3" onClick={handleVerifyEmail}>
                      Verify Email Now
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button variant="primary" size="lg" onClick={() => router.push("/dashboard")}>
                  Go to Member Dashboard
                </Button>
                <Button variant="outline" size="lg" onClick={() => router.push("/dashboard/profile")}>
                  Submit ID for Verified Badge
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="mt-8 p-6 sm:p-8">
              {/* Stepper */}
              <div className="mb-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {STEPS.map((label, idx) => {
                  const num = idx + 1;
                  const active = step === num;
                  const done = step > num;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStep(num)}
                      className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                        active
                          ? "border-[#702C3B] bg-[#702C3B] text-white"
                          : done
                          ? "border-[#C5A15A] bg-[#FAF6ED] text-[#702C3B]"
                          : "border-[#EDE3D3] bg-white text-[#302A28]/60"
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase">Step {num}</span>
                      <span className="line-clamp-1 text-xs font-medium">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Step 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Account &amp; Profile Creator</h2>
                  <Select
                    label="Creating Profile For"
                    value={form.createdFor}
                    onChange={(e) => setForm({ ...form, createdFor: e.target.value })}
                  >
                    <option value="self">Myself (Self)</option>
                    <option value="son">My Son</option>
                    <option value="daughter">My Daughter</option>
                    <option value="brother">My Brother</option>
                    <option value="sister">My Sister</option>
                    <option value="relative">Relative / Family Friend</option>
                  </Select>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Email Address *"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                    />
                    <Input
                      label="Mobile Number (Nepal) *"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="9841XXXXXX"
                    />
                  </div>
                  <Input
                    label="Password (8+ characters) *"
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Create a secure password"
                  />
                </div>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Personal &amp; Cultural Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Bride / Groom Full Name *"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Full legal name"
                    />
                    <Select
                      label="Gender *"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    >
                      <option value="female">Female (Bride)</option>
                      <option value="male">Male (Groom)</option>
                      <option value="other">Other</option>
                    </Select>
                    <Input
                      label="Date of Birth (Must be 20+) *"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    />
                    <Select
                      label="Marital Status"
                      value={form.maritalStatus}
                      onChange={(e) => setForm({ ...form, maritalStatus: e.target.value })}
                    >
                      <option value="never_married">Never Married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                      <option value="awaiting_divorce">Awaiting Divorce</option>
                    </Select>
                    <Input
                      label="Height (cm)"
                      type="number"
                      min={120}
                      max={220}
                      value={form.heightCm}
                      onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) })}
                    />
                    <Select
                      label="Mother Tongue"
                      value={form.motherTongue}
                      onChange={(e) => setForm({ ...form, motherTongue: e.target.value })}
                    >
                      {MOTHER_TONGUES.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </Select>
                    <Select
                      label="Religion (Optional)"
                      value={form.religion}
                      onChange={(e) => setForm({ ...form, religion: e.target.value })}
                    >
                      {RELIGIONS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </Select>
                    <Select
                      label="Caste / Community (Optional)"
                      value={form.community}
                      onChange={(e) => setForm({ ...form, community: e.target.value })}
                    >
                      <option value="">Prefer not to specify</option>
                      {COMMUNITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Province, District &amp; City</h2>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Select
                      label="Province *"
                      value={form.province}
                      onChange={(e) => {
                        const nextProv = NEPAL_PROVINCES.find((p) => p.name === e.target.value);
                        setForm({
                          ...form,
                          province: e.target.value,
                          district: nextProv?.districts[0] ?? "",
                        });
                      }}
                    >
                      {NEPAL_PROVINCES.map((p) => (
                        <option key={p.name} value={p.name}>{p.name}</option>
                      ))}
                    </Select>
                    <Select
                      label="District *"
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                    >
                      {activeProvince.districts.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </Select>
                    <Input
                      label="City / Municipality *"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="e.g. Patan, Pokhara, Biratnagar"
                    />
                  </div>
                  <Textarea
                    label="About Yourself / Family Introduction"
                    rows={4}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Share values, personality, interests, and upbringing..."
                  />
                </div>
              )}

              {/* Step 4 */}
              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Education &amp; Career</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      label="Highest Education"
                      value={form.highestDegree}
                      onChange={(e) => setForm({ ...form, highestDegree: e.target.value })}
                    >
                      {EDUCATION_LEVELS.map((ed) => (
                        <option key={ed} value={ed}>{ed}</option>
                      ))}
                    </Select>
                    <Input
                      label="Field of Study"
                      value={form.fieldOfStudy}
                      onChange={(e) => setForm({ ...form, fieldOfStudy: e.target.value })}
                      placeholder="e.g. Civil Engineering, Medicine, Finance"
                    />
                    <Input
                      label="University / Institution"
                      value={form.institution}
                      onChange={(e) => setForm({ ...form, institution: e.target.value })}
                      placeholder="e.g. Tribhuvan University, Kathmandu University"
                    />
                    <Select
                      label="Profession"
                      value={form.profession}
                      onChange={(e) => setForm({ ...form, profession: e.target.value })}
                    >
                      {PROFESSIONS.map((pr) => (
                        <option key={pr} value={pr}>{pr}</option>
                      ))}
                    </Select>
                    <Select
                      label="Employment Sector"
                      value={form.employmentSector}
                      onChange={(e) => setForm({ ...form, employmentSector: e.target.value })}
                    >
                      <option value="private">Private Sector</option>
                      <option value="government">Government / Civil Service</option>
                      <option value="business">Business / Entrepreneur</option>
                      <option value="ngo_ingo">NGO / INGO</option>
                      <option value="abroad">Working Abroad</option>
                      <option value="student">Higher Studies</option>
                    </Select>
                    <Select
                      label="Annual Income (Optional)"
                      value={form.annualIncomeNpr}
                      onChange={(e) => setForm({ ...form, annualIncomeNpr: e.target.value })}
                    >
                      {INCOME_RANGES_NPR.map((inc) => (
                        <option key={inc} value={inc}>{inc}</option>
                      ))}
                    </Select>
                  </div>
                </div>
              )}

              {/* Step 5 */}
              {step === 5 && (
                <div className="space-y-4">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Family Background &amp; Partner Preferences</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                      label="Family Type"
                      value={form.familyType}
                      onChange={(e) => setForm({ ...form, familyType: e.target.value })}
                    >
                      <option value="nuclear">Nuclear Family</option>
                      <option value="joint">Joint Family</option>
                      <option value="extended">Extended Family</option>
                    </Select>
                    <Select
                      label="Family Values"
                      value={form.familyValues}
                      onChange={(e) => setForm({ ...form, familyValues: e.target.value })}
                    >
                      <option value="traditional">Traditional</option>
                      <option value="moderate">Moderate</option>
                      <option value="liberal">Liberal</option>
                    </Select>
                    <Input
                      label="Father's Occupation"
                      value={form.fatherOccupation}
                      onChange={(e) => setForm({ ...form, fatherOccupation: e.target.value })}
                      placeholder="e.g. Business Owner, Retired Officer"
                    />
                    <Input
                      label="Mother's Occupation"
                      value={form.motherOccupation}
                      onChange={(e) => setForm({ ...form, motherOccupation: e.target.value })}
                      placeholder="e.g. Teacher, Homemaker"
                    />
                    <Input
                      label="Partner Min Age"
                      type="number"
                      min={20}
                      max={70}
                      value={form.preferredMinAge}
                      onChange={(e) => setForm({ ...form, preferredMinAge: Number(e.target.value) })}
                    />
                    <Input
                      label="Partner Max Age"
                      type="number"
                      min={20}
                      max={75}
                      value={form.preferredMaxAge}
                      onChange={(e) => setForm({ ...form, preferredMaxAge: Number(e.target.value) })}
                    />
                  </div>
                  <Textarea
                    label="Partner Expectations"
                    rows={3}
                    value={form.partnerExpectations}
                    onChange={(e) => setForm({ ...form, partnerExpectations: e.target.value })}
                    placeholder="Describe qualities, values, or location preferences in a life partner..."
                  />
                </div>
              )}

              {/* Step 6 */}
              {step === 6 && (
                <div className="space-y-5">
                  <h2 className="font-serif text-xl font-bold text-[#702C3B]">Profile Photograph &amp; Finish</h2>
                  <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-[#C5A15A] bg-[#FAF6ED] p-6 text-center">
                    {form.photoUrl ? (
                      <img
                        src={form.photoUrl}
                        alt="Uploaded portrait"
                        className="h-44 w-36 rounded-xl object-cover shadow-md"
                      />
                    ) : (
                      <Upload className="h-10 w-10 text-[#702C3B]/60" />
                    )}
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center gap-2 rounded-xl bg-[#702C3B] px-4 py-2 text-sm font-medium text-white hover:bg-[#58202D]">
                        {uploadingPhoto ? "Uploading..." : form.photoUrl ? "Change Photograph" : "Upload Profile Photograph"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-[#302A28]/65">
                      JPG, PNG, or WebP up to 5MB. You can control who sees your photos in Dashboard Settings.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-[#EDE3D3]/50 p-4 text-xs text-[#302A28]/80">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#702C3B]" />
                    <span>
                      By registering, you confirm the person is at least 20 years old and agree to Sajilo Milan&apos;s{" "}
                      <Link href="/privacy-policy" className="underline">Privacy Policy</Link> and{" "}
                      <Link href="/terms" className="underline">Terms &amp; Conditions</Link>.
                    </span>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D3] pt-6">
                <div className="flex gap-2">
                  {step > 1 && (
                    <Button variant="outline" onClick={() => setStep(step - 1)}>
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => submitRegistration(true)}
                    loading={submitting}
                  >
                    <Save className="h-4 w-4" /> Save &amp; Continue Later
                  </Button>
                </div>

                {step < 6 ? (
                  <Button variant="primary" onClick={() => setStep(step + 1)}>
                    Next Step <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => submitRegistration(false)} loading={submitting}>
                    Complete Registration
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
