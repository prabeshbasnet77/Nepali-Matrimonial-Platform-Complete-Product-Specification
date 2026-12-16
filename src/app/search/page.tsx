"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProfileCard } from "@/components/ProfileCard";
import { Button, Card, EmptyState, Input, Select, Skeleton } from "@/components/ui";
import {
  COMMUNITIES,
  EDUCATION_LEVELS,
  MOTHER_TONGUES,
  NEPAL_PROVINCES,
  PROFESSIONS,
  RELIGIONS,
} from "@/lib/nepal-data";
import type { PublicProfileCard } from "@/lib/matching";
import { Filter, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";

function SearchContent() {
  const sp = useSearchParams();
  const [profiles, setProfiles] = useState<PublicProfileCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    q: sp.get("q") ?? "",
    gender: sp.get("gender") ?? "all",
    minAge: sp.get("minAge") ?? "20",
    maxAge: sp.get("maxAge") ?? "45",
    minHeight: sp.get("minHeight") ?? "140",
    maxHeight: sp.get("maxHeight") ?? "200",
    province: sp.get("province") ?? "all",
    district: sp.get("district") ?? "all",
    religion: sp.get("religion") ?? "all",
    community: sp.get("community") ?? "all",
    maritalStatus: sp.get("maritalStatus") ?? "all",
    motherTongue: sp.get("motherTongue") ?? "all",
    education: sp.get("education") ?? "all",
    profession: sp.get("profession") ?? "all",
    diet: sp.get("diet") ?? "all",
    verifiedOnly: sp.get("verifiedOnly") === "true",
    sort: sp.get("sort") ?? "relevant",
  });

  const runSearch = useCallback(async (f: typeof filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => {
        if (v !== "" && v !== "all" && v !== false) params.set(k, String(v));
      });
      const res = await fetch(`/api/profiles?${params.toString()}`);
      const data = await res.json();
      setProfiles(data.profiles ?? []);
      setTotal(data.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runSearch(filters);
  }, [filters, runSearch]);

  const activeProvince = NEPAL_PROVINCES.find((p) => p.name === filters.province);

  const resetFilters = () => {
    setFilters({
      q: "",
      gender: "all",
      minAge: "20",
      maxAge: "45",
      minHeight: "140",
      maxHeight: "200",
      province: "all",
      district: "all",
      religion: "all",
      community: "all",
      maritalStatus: "all",
      motherTongue: "all",
      education: "all",
      profession: "all",
      diet: "all",
      verifiedOnly: false,
      sort: "relevant",
    });
  };

  const FilterPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-[#702C3B]">
          <SlidersHorizontal className="h-4 w-4" /> Match Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-[#9B3038] hover:underline cursor-pointer"
        >
          Reset All
        </button>
      </div>

      <Input
        label="Keyword / Code / City"
        value={filters.q}
        onChange={(e) => setFilters({ ...filters, q: e.target.value })}
        placeholder="Name, SM-1024, Patan..."
      />

      <Select
        label="Looking For"
        value={filters.gender}
        onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
      >
        <option value="all">All Profiles</option>
        <option value="female">Bride (Female)</option>
        <option value="male">Groom (Male)</option>
      </Select>

      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min Age"
          type="number"
          min={20}
          max={70}
          value={filters.minAge}
          onChange={(e) => setFilters({ ...filters, minAge: e.target.value })}
        />
        <Input
          label="Max Age"
          type="number"
          min={20}
          max={75}
          value={filters.maxAge}
          onChange={(e) => setFilters({ ...filters, maxAge: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Input
          label="Min Height (cm)"
          type="number"
          min={120}
          max={220}
          value={filters.minHeight}
          onChange={(e) => setFilters({ ...filters, minHeight: e.target.value })}
        />
        <Input
          label="Max Height (cm)"
          type="number"
          min={120}
          max={220}
          value={filters.maxHeight}
          onChange={(e) => setFilters({ ...filters, maxHeight: e.target.value })}
        />
      </div>

      <Select
        label="Province"
        value={filters.province}
        onChange={(e) => setFilters({ ...filters, province: e.target.value, district: "all" })}
      >
        <option value="all">All Provinces</option>
        {NEPAL_PROVINCES.map((p) => (
          <option key={p.name} value={p.name}>{p.name}</option>
        ))}
      </Select>

      {activeProvince && (
        <Select
          label="District"
          value={filters.district}
          onChange={(e) => setFilters({ ...filters, district: e.target.value })}
        >
          <option value="all">All Districts</option>
          {activeProvince.districts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
      )}

      <Select
        label="Religion"
        value={filters.religion}
        onChange={(e) => setFilters({ ...filters, religion: e.target.value })}
      >
        <option value="all">All Religions</option>
        {RELIGIONS.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </Select>

      <Select
        label="Community"
        value={filters.community}
        onChange={(e) => setFilters({ ...filters, community: e.target.value })}
      >
        <option value="all">All Communities</option>
        {COMMUNITIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </Select>

      <Select
        label="Mother Tongue"
        value={filters.motherTongue}
        onChange={(e) => setFilters({ ...filters, motherTongue: e.target.value })}
      >
        <option value="all">All Languages</option>
        {MOTHER_TONGUES.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </Select>

      <Select
        label="Education"
        value={filters.education}
        onChange={(e) => setFilters({ ...filters, education: e.target.value })}
      >
        <option value="all">Any Education</option>
        {EDUCATION_LEVELS.map((ed) => (
          <option key={ed} value={ed}>{ed}</option>
        ))}
      </Select>

      <Select
        label="Profession"
        value={filters.profession}
        onChange={(e) => setFilters({ ...filters, profession: e.target.value })}
      >
        <option value="all">Any Profession</option>
        {PROFESSIONS.map((pr) => (
          <option key={pr} value={pr}>{pr}</option>
        ))}
      </Select>

      <Select
        label="Marital Status"
        value={filters.maritalStatus}
        onChange={(e) => setFilters({ ...filters, maritalStatus: e.target.value })}
      >
        <option value="all">Any Status</option>
        <option value="never_married">Never Married</option>
        <option value="divorced">Divorced</option>
        <option value="widowed">Widowed</option>
        <option value="awaiting_divorce">Awaiting Divorce</option>
      </Select>

      <Select
        label="Diet"
        value={filters.diet}
        onChange={(e) => setFilters({ ...filters, diet: e.target.value })}
      >
        <option value="all">Any Diet</option>
        <option value="vegetarian">Vegetarian</option>
        <option value="non_vegetarian">Non-Vegetarian</option>
        <option value="eggetarian">Eggetarian</option>
        <option value="vegan">Vegan</option>
      </Select>

      <label className="flex items-center gap-2 rounded-xl border border-[#EDE3D3] bg-[#FAF6ED] px-3 py-2.5 text-xs font-medium text-[#302A28] cursor-pointer">
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
          className="h-4 w-4 accent-[#702C3B]"
        />
        ID-Verified Profiles Only
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EDE3D3] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
            Search Verified Profiles
          </h1>
          <p className="mt-1 text-sm text-[#302A28]/75">
            Showing {total} compatible matrimonial profiles across Nepal
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <Filter className="h-4 w-4" /> Filters
          </Button>
          <div className="w-48">
            <Select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            >
              <option value="relevant">Sort: Relevant Matches</option>
              <option value="recent">Sort: Recently Joined</option>
              <option value="verified">Sort: Verified Profiles</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <Card className="sticky top-24 p-5">{FilterPanel}</Card>
        </aside>

        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex bg-[#302A28]/50 lg:hidden">
            <div className="h-full w-80 max-w-full overflow-y-auto bg-white p-6">
              <div className="mb-4 flex justify-end">
                <button type="button" onClick={() => setMobileFiltersOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              {FilterPanel}
              <Button className="mt-6 w-full" onClick={() => setMobileFiltersOpen(false)}>
                Apply Filters
              </Button>
            </div>
          </div>
        )}

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          ) : profiles.length === 0 ? (
            <EmptyState
              icon={<SearchIcon className="h-7 w-7" />}
              title="No matching profiles found"
              description="Try broadening your age range, province, or community filters to discover more matches."
              action={<Button onClick={resetFilters}>Reset All Filters</Button>}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {profiles.map((p) => (
                <ProfileCard key={p.id} profile={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="mx-auto max-w-7xl p-10">Loading search...</div>}>
          <SearchContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
