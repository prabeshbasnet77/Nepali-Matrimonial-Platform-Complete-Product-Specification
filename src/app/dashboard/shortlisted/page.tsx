"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Bookmark, Trash2 } from "lucide-react";

interface ShortlistItem {
  shortlist_id: string;
  id: string;
  profile_code: string;
  full_name: string;
  age: number;
  city: string;
  district: string;
  profession: string | null;
  verification_status: string;
  photo_url: string | null;
}

export default function ShortlistedPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/member/shortlists")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removeShortlist = async (targetProfileId: string) => {
    await fetch("/api/member/shortlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetProfileId }),
    });
    toast({ type: "info", title: "Removed from shortlist" });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Shortlisted Profiles</h1>
        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7" />}
            title="No shortlisted profiles yet"
            description="Bookmark promising profiles while browsing so your family can review them together."
            action={<Link href="/search"><Button>Explore Profiles</Button></Link>}
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.shortlist_id} className="p-5 flex flex-col justify-between">
                <div className="flex gap-4">
                  <img
                    src={item.photo_url || "/images/profiles/female-1.jpg"}
                    alt={item.full_name}
                    className="h-20 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <Badge variant={item.verification_status === "verified" ? "verified" : "default"}>
                      {item.profile_code}
                    </Badge>
                    <h2 className="mt-1 font-serif text-lg font-bold text-[#302A28]">{item.full_name}</h2>
                    <p className="text-xs text-[#302A28]/75">
                      {item.age} yrs • {item.city}, {item.district}
                    </p>
                    <p className="text-xs text-[#702C3B]">{item.profession ?? ""}</p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 border-t border-[#EDE3D3] pt-3">
                  <Link href={`/profiles/${item.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">View Profile</Button>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => removeShortlist(item.id)}>
                    <Trash2 className="h-4 w-4 text-[#9B3038]" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
