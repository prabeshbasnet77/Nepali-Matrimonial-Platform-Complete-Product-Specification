"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { Eye } from "lucide-react";

interface VisitorItem {
  view_id: string;
  viewed_at: string;
  id: string;
  profile_code: string;
  full_name: string;
  age: number;
  city: string;
  district: string;
  profession: string | null;
  photo_url: string | null;
}

export default function VisitorsPage() {
  const [visitors, setVisitors] = useState<VisitorItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/member/visitors")
      .then((r) => r.json())
      .then((d) => setVisitors(d.visitors ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Who Viewed Me</h1>
        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : visitors.length === 0 ? (
          <EmptyState
            icon={<Eye className="h-7 w-7" />}
            title="No recent profile views yet"
            description="Complete your profile details and verify your ID to appear higher in family searches."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visitors.map((v) => (
              <Card key={v.view_id} className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={v.photo_url || "/images/profiles/male-1.jpg"}
                    alt={v.full_name}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-serif font-bold text-[#302A28]">{v.full_name}</p>
                    <p className="text-xs text-[#302A28]/70">{v.age} yrs • {v.city}</p>
                    <Badge variant="default" className="mt-1 text-[10px]">
                      {new Date(v.viewed_at).toLocaleDateString()}
                    </Badge>
                  </div>
                </div>
                <Link href={`/profiles/${v.id}`}>
                  <Button size="sm" variant="outline">View</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
