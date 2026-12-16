"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Input, Select, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Search, Star } from "lucide-react";

interface AdminUserRow {
  id: string;
  email: string;
  phone: string | null;
  account_status: string;
  profile_id: string | null;
  profile_code: string | null;
  full_name: string | null;
  province: string | null;
  city: string | null;
  verification_status: string | null;
  is_featured: boolean;
  plan_code: string | null;
}

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback((queryStr: string) => {
    setLoading(true);
    fetch(`/api/admin/users?q=${encodeURIComponent(queryStr)}`)
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load(q);
  }, [q, load]);

  const updateUser = async (userId: string, payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Action denied", description: d.error });
      return;
    }
    toast({ type: "success", title: "Member account updated" });
    load(q);
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">User Management</h1>
          <div className="relative w-72">
            <Search className="absolute top-3 left-3 h-4 w-4 text-[#302A28]/50" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, phone, code..."
              className="pl-9"
            />
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <Card className="overflow-x-auto p-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EDE3D3] text-xs uppercase text-[#302A28]/60">
                  <th className="py-3 px-2">Member</th>
                  <th className="py-3 px-2">Location</th>
                  <th className="py-3 px-2">Verification</th>
                  <th className="py-3 px-2">Plan</th>
                  <th className="py-3 px-2">Featured</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[#EDE3D3]/60">
                    <td className="py-3 px-2">
                      <p className="font-semibold text-[#302A28]">{u.full_name ?? "Incomplete"}</p>
                      <p className="text-xs text-[#302A28]/65">{u.email} • {u.profile_code}</p>
                    </td>
                    <td className="py-3 px-2 text-xs">{u.city ? `${u.city}, ${u.province}` : "—"}</td>
                    <td className="py-3 px-2">
                      <Badge variant={u.verification_status === "verified" ? "verified" : "warning"}>
                        {u.verification_status ?? "unverified"}
                      </Badge>
                    </td>
                    <td className="py-3 px-2">
                      <Select
                        value={u.plan_code ?? "FREE"}
                        onChange={(e) => updateUser(u.id, { planCode: e.target.value })}
                        className="py-1 text-xs"
                      >
                        <option value="FREE">FREE</option>
                        <option value="PREMIUM">PREMIUM</option>
                        <option value="ELITE">ELITE</option>
                      </Select>
                    </td>
                    <td className="py-3 px-2">
                      <Button
                        size="sm"
                        variant={u.is_featured ? "gold" : "outline"}
                        onClick={() => updateUser(u.id, { isFeatured: !u.is_featured })}
                      >
                        <Star className="h-3.5 w-3.5" /> {u.is_featured ? "Featured" : "Feature"}
                      </Button>
                    </td>
                    <td className="py-3 px-2">
                      <Badge variant={u.account_status === "active" ? "verified" : "danger"}>
                        {u.account_status}
                      </Badge>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex flex-wrap gap-1.5">
                        {u.profile_id && (
                          <Link href={`/profiles/${u.profile_id}`}>
                            <Button size="sm" variant="ghost">View</Button>
                          </Link>
                        )}
                        {u.account_status === "active" ? (
                          <Button size="sm" variant="outline" onClick={() => updateUser(u.id, { accountStatus: "suspended" })}>
                            Suspend
                          </Button>
                        ) : (
                          <Button size="sm" variant="primary" onClick={() => updateUser(u.id, { accountStatus: "active" })}>
                            Activate
                          </Button>
                        )}
                        {u.account_status !== "deleted" && (
                          <Button size="sm" variant="danger" onClick={() => updateUser(u.id, { accountStatus: "deleted" })}>
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </AdminShell>
  );
}
