"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Button, Card, Input, Select, Skeleton, Textarea } from "@/components/ui";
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
import { Save, Upload } from "lucide-react";

export default function EditProfilePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [profile, setProfile] = useState<Record<string, string | number>>({});
  const [family, setFamily] = useState<Record<string, string | number>>({});
  const [education, setEducation] = useState<Record<string, string>>({});
  const [career, setCareer] = useState<Record<string, string | boolean>>({});
  const [preferences, setPreferences] = useState<Record<string, string | number>>({});

  useEffect(() => {
    fetch("/api/member/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.profile) setProfile(d.profile);
        if (d.family) setFamily(d.family);
        if (d.education) setEducation(d.education);
        if (d.career) setCareer(d.career);
        if (d.preferences) setPreferences(d.preferences);
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads/photo", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Upload failed", description: data.error });
      return;
    }
    setNewPhotoUrl(data.url);
    toast({ type: "success", title: "New primary photo ready — click Save Changes" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/member/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          family,
          education,
          career,
          preferences,
          newPhotoUrl: newPhotoUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Save failed", description: data.error });
        return;
      }
      toast({
        type: "success",
        title: "Profile Saved!",
        description: `Profile completion is now ${data.profileCompletion}%.`,
      });
    } finally {
      setSaving(false);
    }
  };

  const activeProvince =
    NEPAL_PROVINCES.find((p) => p.name === profile.province) ?? NEPAL_PROVINCES[2];

  return (
    <DashboardShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Edit Profile</h1>

        {loading ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <Card className="p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Personal &amp; Location</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={String(profile.full_name ?? "")}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                />
                <Input
                  label="Height (cm)"
                  type="number"
                  value={Number(profile.height_cm ?? 165)}
                  onChange={(e) => setProfile({ ...profile, height_cm: Number(e.target.value) })}
                />
                <Select
                  label="Religion"
                  value={String(profile.religion ?? "Hindu")}
                  onChange={(e) => setProfile({ ...profile, religion: e.target.value })}
                >
                  {RELIGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </Select>
                <Select
                  label="Community"
                  value={String(profile.community ?? "")}
                  onChange={(e) => setProfile({ ...profile, community: e.target.value })}
                >
                  <option value="">Prefer not to say</option>
                  {COMMUNITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <Select
                  label="Mother Tongue"
                  value={String(profile.mother_tongue ?? "Nepali")}
                  onChange={(e) => setProfile({ ...profile, mother_tongue: e.target.value })}
                >
                  {MOTHER_TONGUES.map((m) => <option key={m} value={m}>{m}</option>)}
                </Select>
                <Select
                  label="Diet"
                  value={String(profile.diet ?? "non_vegetarian")}
                  onChange={(e) => setProfile({ ...profile, diet: e.target.value })}
                >
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non_vegetarian">Non-Vegetarian</option>
                  <option value="eggetarian">Eggetarian</option>
                  <option value="vegan">Vegan</option>
                </Select>
                <Select
                  label="Province"
                  value={String(profile.province ?? "Bagmati")}
                  onChange={(e) => setProfile({ ...profile, province: e.target.value })}
                >
                  {NEPAL_PROVINCES.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                </Select>
                <Select
                  label="District"
                  value={String(profile.district ?? "Kathmandu")}
                  onChange={(e) => setProfile({ ...profile, district: e.target.value })}
                >
                  {activeProvince.districts.map((d) => <option key={d} value={d}>{d}</option>)}
                </Select>
                <Input
                  label="City / Municipality"
                  value={String(profile.city ?? "")}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                />
                <Input
                  label="Hobbies & Interests"
                  value={String(profile.hobbies ?? "")}
                  onChange={(e) => setProfile({ ...profile, hobbies: e.target.value })}
                />
              </div>
              <Textarea
                label="About / Bio"
                rows={4}
                value={String(profile.bio ?? "")}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              />
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Education &amp; Career</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Highest Degree"
                  value={String(education.highest_degree ?? "Bachelor's Degree")}
                  onChange={(e) => setEducation({ ...education, highest_degree: e.target.value })}
                >
                  {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                </Select>
                <Input
                  label="Field of Study"
                  value={String(education.field_of_study ?? "")}
                  onChange={(e) => setEducation({ ...education, field_of_study: e.target.value })}
                />
                <Input
                  label="Institution"
                  value={String(education.institution ?? "")}
                  onChange={(e) => setEducation({ ...education, institution: e.target.value })}
                />
                <Select
                  label="Profession"
                  value={String(career.profession ?? "Software Engineer / IT")}
                  onChange={(e) => setCareer({ ...career, profession: e.target.value })}
                >
                  {PROFESSIONS.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
                </Select>
                <Input
                  label="Company / Organization"
                  value={String(career.company_name ?? "")}
                  onChange={(e) => setCareer({ ...career, company_name: e.target.value })}
                />
                <Select
                  label="Annual Income (NPR)"
                  value={String(career.annual_income_npr ?? "Prefer not to disclose")}
                  onChange={(e) => setCareer({ ...career, annual_income_npr: e.target.value })}
                >
                  {INCOME_RANGES_NPR.map((inc) => <option key={inc} value={inc}>{inc}</option>)}
                </Select>
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Family &amp; Partner Preferences</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Family Type"
                  value={String(family.family_type ?? "nuclear")}
                  onChange={(e) => setFamily({ ...family, family_type: e.target.value })}
                >
                  <option value="nuclear">Nuclear</option>
                  <option value="joint">Joint</option>
                  <option value="extended">Extended</option>
                </Select>
                <Select
                  label="Family Values"
                  value={String(family.family_values ?? "moderate")}
                  onChange={(e) => setFamily({ ...family, family_values: e.target.value })}
                >
                  <option value="traditional">Traditional</option>
                  <option value="moderate">Moderate</option>
                  <option value="liberal">Liberal</option>
                </Select>
                <Input
                  label="Father's Occupation"
                  value={String(family.father_occupation ?? "")}
                  onChange={(e) => setFamily({ ...family, father_occupation: e.target.value })}
                />
                <Input
                  label="Mother's Occupation"
                  value={String(family.mother_occupation ?? "")}
                  onChange={(e) => setFamily({ ...family, mother_occupation: e.target.value })}
                />
                <Input
                  label="Partner Min Age"
                  type="number"
                  value={Number(preferences.min_age ?? 22)}
                  onChange={(e) => setPreferences({ ...preferences, min_age: Number(e.target.value) })}
                />
                <Input
                  label="Partner Max Age"
                  type="number"
                  value={Number(preferences.max_age ?? 34)}
                  onChange={(e) => setPreferences({ ...preferences, max_age: Number(e.target.value) })}
                />
              </div>
              <Textarea
                label="Partner Expectations"
                rows={3}
                value={String(preferences.partner_expectations ?? "")}
                onChange={(e) => setPreferences({ ...preferences, partner_expectations: e.target.value })}
              />
            </Card>

            <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-[#702C3B]">Update Primary Photograph</h2>
                <p className="text-xs text-[#302A28]/70">Upload a new portrait (JPG/PNG/WebP up to 5MB).</p>
              </div>
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-[#702C3B] px-4 py-2 text-xs font-semibold text-[#702C3B] hover:bg-[#FAF6ED]">
                <Upload className="h-4 w-4" />
                {newPhotoUrl ? "New Photo Selected" : "Choose Image"}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="lg" loading={saving}>
                <Save className="h-4 w-4" /> Save All Profile Changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </DashboardShell>
  );
}
