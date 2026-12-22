"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Bookmark, Heart, Lock, MapPin, Briefcase, GraduationCap, Sparkles } from "lucide-react";
import { PublicProfileCard } from "@/lib/matching";
import { formatHeightCm } from "@/lib/nepal-data";
import { Badge, Button, Card } from "./ui";
import { useToast } from "./ToastProvider";
import { useLanguage } from "./LanguageProvider";

export function ProfileCard({
  profile,
  initialShortlisted = false,
  onShortlistChange,
  onInterestSent,
}: {
  profile: PublicProfileCard;
  initialShortlisted?: boolean;
  onShortlistChange?: (id: string, active: boolean) => void;
  onInterestSent?: (id: string) => void;
}) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [shortlisted, setShortlisted] = useState(initialShortlisted);
  const [sending, setSending] = useState(false);
  const [interestDone, setInterestDone] = useState(false);
  const [popHeart, setPopHeart] = useState(false);

  const handleShortlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/member/shortlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetProfileId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Sign in required", description: data.error });
        return;
      }
      setShortlisted(data.shortlisted);
      setPopHeart(true);
      setTimeout(() => setPopHeart(false), 450);
      onShortlistChange?.(profile.id, data.shortlisted);
      toast({
        type: "success",
        title: data.shortlisted ? "Added to Shortlist" : "Removed from Shortlist",
      });
    } catch {
      toast({ type: "error", title: "Could not update shortlist" });
    }
  };

  const handleSendInterest = async (e: React.MouseEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/member/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverProfileId: profile.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Interest not sent", description: data.error });
        return;
      }
      setInterestDone(true);
      onInterestSent?.(profile.id);
      toast({
        type: "success",
        title: "Interest Sent",
        description: `Your proposal request has been sent to ${profile.fullName}.`,
      });
    } catch {
      toast({ type: "error", title: "Network error" });
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="card-editorial-hover group flex flex-col overflow-hidden">
      <Link href={`/profiles/${profile.id}`} className="relative block aspect-[4/4.3] overflow-hidden bg-[#EDE3D3]">
        {profile.photoLocked || !profile.photoUrl ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#EDE3D3] p-6 text-center text-[#702C3B]">
            <Lock className="mb-2 h-8 w-8 opacity-75" />
            <p className="text-xs font-medium">
              {profile.photoLocked ? "Photo visible to connected / verified members" : "No photo uploaded"}
            </p>
          </div>
        ) : (
          <>
            <img
              src={profile.photoUrl}
              alt={profile.fullName}
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#302A28]/55 via-[#302A28]/15 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
          </>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {profile.verificationStatus === "verified" && (
            <Badge variant="verified" className="shadow-xs backdrop-blur-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>
              <BadgeCheck className="h-3.5 w-3.5" />
              {t("verifiedBadge")}
            </Badge>
          )}
          {profile.planCode === "ELITE" && (
            <Badge variant="gold" className="bg-[#302A28]/85 text-[#DFC388] border-[#C5A15A]">
              <Sparkles className="h-3 w-3" /> Elite
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={handleShortlist}
          title={shortlisted ? t("shortlisted") : t("shortlist")}
          className={`absolute top-3 right-3 rounded-full p-2 shadow-sm transition-all duration-200 hover:scale-110 cursor-pointer ${
            shortlisted
              ? "bg-[#702C3B] text-white"
              : "bg-white/90 text-[#302A28] hover:bg-white hover:text-[#702C3B]"
          } ${popHeart ? "animate-heart-pop" : ""}`}
        >
          <Bookmark className="h-4 w-4" fill={shortlisted ? "currentColor" : "none"} />
        </button>

        {profile.compatibilityScore && (
          <div className="absolute bottom-3 left-3 rounded-full border border-[#C5A15A]/45 bg-[#302A28]/80 px-2.5 py-1 text-[11px] font-medium text-[#FAF6ED] backdrop-blur-xs">
            {profile.compatibilityScore}% Match
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/profiles/${profile.id}`} className="font-serif text-lg font-bold text-[#302A28] hover:text-[#702C3B]">
              {profile.fullName}
            </Link>
            <p className="text-xs font-medium text-[#702C3B]">
              {profile.age} {t("yearsOld")} • {formatHeightCm(profile.heightCm)} • {profile.profileCode}
            </p>
          </div>
          {profile.createdFor !== "self" && (
            <Badge variant="default" className="shrink-0 capitalize text-[10px]">
              By Family ({profile.createdFor})
            </Badge>
          )}
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-[#302A28]/80">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C5A15A]" />
            <span className="truncate">
              {profile.city}, {profile.district} ({profile.province})
            </span>
          </div>
          {profile.profession && (
            <div className="flex items-center gap-2">
              <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#C5A15A]" />
              <span className="truncate">{profile.profession}</span>
            </div>
          )}
          {profile.highestDegree && (
            <div className="flex items-center gap-2">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#C5A15A]" />
              <span className="truncate">
                {profile.highestDegree} {profile.community ? `• ${profile.community}` : ""}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2 pt-2 border-t border-[#EDE3D3]">
          <Link href={`/profiles/${profile.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              {t("viewProfile")}
            </Button>
          </Link>
          <Button
            variant={interestDone ? "gold" : "primary"}
            size="sm"
            className="flex-1"
            loading={sending}
            disabled={interestDone}
            onClick={handleSendInterest}
          >
            <Heart className="h-3.5 w-3.5" />
            {interestDone ? "Sent" : t("sendInterest")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
