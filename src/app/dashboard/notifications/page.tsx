"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, EmptyState, Skeleton } from "@/components/ui";
import { Bell, CheckCheck } from "lucide-react";

interface NotifItem {
  id: string;
  type: string;
  title: string;
  body: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotifItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/member/notifications")
      .then((r) => r.json())
      .then((d) => setItems(d.notifications ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/member/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    load();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Notifications</h1>
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        </div>

        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-7 w-7" />}
            title="You are all caught up"
            description="Notifications for new interests, messages, and verification updates will appear here."
          />
        ) : (
          <div className="space-y-3">
            {items.map((n) => (
              <Card key={n.id} className={`p-4 flex items-center justify-between gap-4 ${n.is_read ? "opacity-80" : "border-l-4 border-l-[#702C3B]"}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-serif font-bold text-[#302A28]">{n.title}</p>
                    {!n.is_read && <Badge variant="maroon">New</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-[#302A28]/75">{n.body}</p>
                  <p className="mt-1 text-[11px] text-[#302A28]/50">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
                {n.link_url && (
                  <Link href={n.link_url}>
                    <Button size="sm" variant="outline">Open</Button>
                  </Link>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
