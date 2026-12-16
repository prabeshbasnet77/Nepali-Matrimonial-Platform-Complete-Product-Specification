"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileCard } from "@/components/ProfileCard";
import { EmptyState, Skeleton } from "@/components/ui";
import type { PublicProfileCard } from "@/lib/matching";
import { Sparkles } from "lucide-react";

type MatchTab = "relevant" | "recent" | "verified" | "new_recommendations";

export default function DiscoverMatchesPage() {
  const [tab, setTab] = useState<MatchTab>("relevant");
  const [profiles, setProfiles] = useState<PublicProfileCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const sort = tab === "recent" ? "recent" : tab === "verified" ? "verified" : "relevant";
    const verifiedOnly = tab === "verified" ? "&verifiedOnly=true" : "";
    fetch(`/api/profiles?sort=${sort}${verifiedOnly}&limit=24`)
      .then((r) => r.json())
      .then((d) => setProfiles(d.profiles ?? []))
      .finally(() => setLoading(false));
  }, [tab]);

  const tabs: Array<{ id: MatchTab; label: string }> = [
    { id: "relevant", label: "Relevant Matches" },
    { id: "recent", label: "Recently Joined" },
    { id: "verified", label: "Verified Profiles" },
    { id: "new_recommendations", label: "New Recommendations" },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Discover Matches</h1>
          <p className="text-sm text-[#302A28]/70">
            Ranked by your partner preferences, cultural compatibility, and verification trust.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-[#702C3B] text-white"
                  : "border border-[#EDE3D3] bg-white text-[#302A28] hover:bg-[#FAF6ED]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-96" />)}
          </div>
        ) : profiles.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-7 w-7" />}
            title="No matches in this category yet"
            description="Check back soon or adjust your partner preferences in Edit Profile."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {profiles.map((p) => (
              <ProfileCard key={p.id} profile={p} />
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
