"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileCard } from "@/components/ProfileCard";
import { Badge, Button, Card, Skeleton } from "@/components/ui";
import type { PublicProfileCard } from "@/lib/matching";
import { BadgeCheck, Bookmark, Crown, Eye, HeartHandshake, MessageCircle, Sparkles } from "lucide-react";

interface DashboardOverviewData {
  stats: {
    profileCompletion: number;
    profileViews: number;
    verificationStatus: string;
    isDraft: boolean;
    pendingInterestsReceived: number;
    interestsSentCount: number;
    shortlistedCount: number;
    unreadMessages: number;
    unreadNotifications: number;
  };
  subscription: {
    code: string;
    name_en: string;
    expires_at: string | null;
    monthly_interest_limit: number;
  };
  recommendedMatches: PublicProfileCard[];
}

export default function DashboardOverviewPage() {
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Dashboard Overview</h1>
            <p className="text-sm text-[#302A28]/70">
              Track your profile strength, matches, interests, and membership status.
            </p>
          </div>
          <Link href="/dashboard/edit-profile">
            <Button variant="outline">Update Profile</Button>
          </Link>
        </div>

        {loading || !data ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
          </div>
        ) : (
          <>
            {data.stats.isDraft && (
              <Card className="border-[#C5A15A] bg-[#FFFBEB] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-serif text-lg font-bold text-[#702C3B]">Your profile is saved as a draft</p>
                  <p className="text-sm text-[#302A28]/75">
                    Complete and publish your profile so verified families can discover you.
                  </p>
                </div>
                <Link href="/dashboard/edit-profile">
                  <Button variant="primary">Finish Profile Now</Button>
                </Link>
              </Card>
            )}

            {/* Top Widgets */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {/* Profile Completion */}
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#302A28]/60">
                    Profile Completion
                  </span>
                  <Badge variant={data.stats.verificationStatus === "verified" ? "verified" : "warning"}>
                    <BadgeCheck className="h-3 w-3" /> {data.stats.verificationStatus}
                  </Badge>
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-[#702C3B]">
                  {data.stats.profileCompletion}%
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EDE3D3]">
                  <div
                    className="h-full rounded-full bg-[#702C3B]"
                    style={{ width: `${data.stats.profileCompletion}%` }}
                  />
                </div>
                <Link href="/dashboard/profile" className="mt-3 inline-block text-xs font-semibold text-[#702C3B] hover:underline">
                  Verify ID or preview profile &rarr;
                </Link>
              </Card>

              {/* Profile Views */}
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#302A28]/60">
                    Profile Views
                  </span>
                  <Eye className="h-5 w-5 text-[#C5A15A]" />
                </div>
                <p className="mt-2 font-serif text-3xl font-bold text-[#302A28]">
                  {data.stats.profileViews}
                </p>
                <p className="mt-1 text-xs text-[#302A28]/70">
                  {data.stats.unreadMessages} unread messages • {data.stats.unreadNotifications} new alerts
                </p>
                <Link href="/dashboard/visitors" className="mt-3 inline-block text-xs font-semibold text-[#702C3B] hover:underline">
                  See who viewed you &rarr;
                </Link>
              </Card>

              {/* New Interests & Shortlists */}
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#302A28]/60">
                    Interests &amp; Shortlists
                  </span>
                  <HeartHandshake className="h-5 w-5 text-[#9B3038]" />
                </div>
                <div className="mt-2 flex items-baseline gap-4">
                  <div>
                    <span className="font-serif text-3xl font-bold text-[#702C3B]">
                      {data.stats.pendingInterestsReceived}
                    </span>
                    <span className="ml-1 text-xs text-[#302A28]/70">New Received</span>
                  </div>
                  <div>
                    <span className="font-serif text-2xl font-bold text-[#302A28]">
                      {data.stats.shortlistedCount}
                    </span>
                    <span className="ml-1 text-xs text-[#302A28]/70">Shortlisted</span>
                  </div>
                </div>
                <div className="mt-3 flex gap-4 text-xs font-semibold text-[#702C3B]">
                  <Link href="/dashboard/interests-received" className="hover:underline">Review Interests &rarr;</Link>
                  <Link href="/dashboard/shortlisted" className="hover:underline flex items-center gap-1">
                    <Bookmark className="h-3 w-3" /> Shortlist
                  </Link>
                </div>
              </Card>
            </div>

            {/* Membership Banner */}
            <Card className="flex flex-wrap items-center justify-between gap-4 border-[#C5A15A]/45 bg-gradient-to-r from-[#702C3B] to-[#9B3038] p-6 text-white">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-white/15 p-3 text-[#DFC388]">
                  <Crown className="h-7 w-7" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#DFC388]">
                    Active Plan: {data.subscription.code}
                  </span>
                  <h2 className="font-serif text-xl font-bold">{data.subscription.name_en}</h2>
                  <p className="text-xs text-white/80">
                    Monthly interest allowance: {data.subscription.monthly_interest_limit} requests
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link href="/dashboard/messages">
                  <Button variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
                    <MessageCircle className="h-4 w-4" /> Inbox ({data.stats.unreadMessages})
                  </Button>
                </Link>
                <Link href="/membership">
                  <Button variant="gold">Upgrade Plan</Button>
                </Link>
              </div>
            </Card>

            {/* Recommended Matches */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#702C3B]">
                  <Sparkles className="h-5 w-5 text-[#C5A15A]" /> Recommended Matches For You
                </h2>
                <Link href="/dashboard/matches" className="text-sm font-semibold text-[#702C3B] hover:underline">
                  View All Matches &rarr;
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {data.recommendedMatches.map((m) => (
                  <ProfileCard key={m.id} profile={m} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
