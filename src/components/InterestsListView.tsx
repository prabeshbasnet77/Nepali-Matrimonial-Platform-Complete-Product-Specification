"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, Card, EmptyState, Skeleton } from "./ui";
import { useToast } from "./ToastProvider";
import { Check, HeartHandshake, MessageCircle, X } from "lucide-react";

interface InterestItem {
  interest_id: string;
  status: string;
  message: string | null;
  created_at: string;
  profile_id: string;
  profile_code: string;
  full_name: string;
  age: number;
  city: string;
  district: string;
  profession: string | null;
  photo_url: string | null;
}

export function InterestsListView({ direction }: { direction: "received" | "sent" }) {
  const { toast } = useToast();
  const [items, setItems] = useState<InterestItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch(`/api/member/interests?direction=${direction}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, [direction]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (interestId: string, action: "accept" | "reject" | "withdraw") => {
    const res = await fetch("/api/member/interests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interestId, action }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Could not update", description: data.error });
      return;
    }
    toast({ type: "success", title: `Interest ${action}ed` });
    load();
  };

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<HeartHandshake className="h-7 w-7" />}
        title={direction === "received" ? "No interests received yet" : "No interests sent yet"}
        description="Explore verified profiles and send respectful interest requests."
        action={<Link href="/dashboard/matches"><Button>Discover Matches</Button></Link>}
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card key={item.interest_id} className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={item.photo_url || "/images/profiles/female-1.jpg"}
              alt={item.full_name}
              className="h-18 w-18 rounded-xl object-cover shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <Link href={`/profiles/${item.profile_id}`} className="font-serif text-lg font-bold text-[#702C3B] hover:underline">
                  {item.full_name}
                </Link>
                <Badge
                  variant={
                    item.status === "accepted"
                      ? "verified"
                      : item.status === "rejected" || item.status === "withdrawn"
                      ? "danger"
                      : "gold"
                  }
                  className="capitalize"
                >
                  {item.status}
                </Badge>
              </div>
              <p className="text-xs text-[#302A28]/70">
                {item.age} yrs • {item.city}, {item.district} {item.profession ? `• ${item.profession}` : ""}
              </p>
              {item.message && (
                <p className="mt-2 rounded-lg bg-[#FAF6ED] px-3 py-2 text-xs italic text-[#302A28]/80">
                  &ldquo;{item.message}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {direction === "received" && item.status === "pending" && (
              <>
                <Button size="sm" variant="primary" onClick={() => act(item.interest_id, "accept")}>
                  <Check className="h-4 w-4" /> Accept
                </Button>
                <Button size="sm" variant="outline" onClick={() => act(item.interest_id, "reject")}>
                  <X className="h-4 w-4" /> Decline
                </Button>
              </>
            )}
            {direction === "sent" && item.status === "pending" && (
              <Button size="sm" variant="outline" onClick={() => act(item.interest_id, "withdraw")}>
                Withdraw
              </Button>
            )}
            {item.status === "accepted" && (
              <Link href="/dashboard/messages">
                <Button size="sm" variant="gold">
                  <MessageCircle className="h-4 w-4" /> Message
                </Button>
              </Link>
            )}
            <Link href={`/profiles/${item.profile_id}`}>
              <Button size="sm" variant="ghost">View Profile</Button>
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
