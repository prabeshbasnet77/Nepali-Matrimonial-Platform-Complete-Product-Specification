"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Badge, Button, Card, Input, Select, Skeleton, Textarea } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";

export default function AdminOperationsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [adminUsers, setAdminUsers] = useState<Array<{ user_id: string; email: string; admin_role: string; department: string }>>([]);
  const [auditLogs, setAuditLogs] = useState<Array<{ id: string; actor_email: string | null; actor_role: string | null; action: string; target_type: string; created_at: string }>>([]);
  const [settings, setSettings] = useState<Array<{ key: string; value: string; description: string }>>([]);
  const [provinceAnalytics, setProvinceAnalytics] = useState<Array<{ province: string; count: number }>>([]);
  const [broadcast, setBroadcast] = useState({ title: "", body: "" });
  const [newAdmin, setNewAdmin] = useState({ email: "", password: "", adminRole: "moderator", department: "Verification" });

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/operations")
      .then((r) => r.json())
      .then((d) => {
        setAdminUsers(d.adminUsers ?? []);
        setAuditLogs(d.auditLogs ?? []);
        setSettings(d.settings ?? []);
        setProvinceAnalytics(d.provinceAnalytics ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "broadcast_notification", ...broadcast }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Permission denied", description: d.error });
      return;
    }
    setBroadcast({ title: "", body: "" });
    toast({ type: "success", title: `Sent to ${d.sentCount} members` });
  };

  const createAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/operations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_admin", ...newAdmin }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Could not add admin", description: d.error });
      return;
    }
    setNewAdmin({ email: "", password: "", adminRole: "moderator", department: "Verification" });
    toast({ type: "success", title: "Admin role created" });
    load();
  };

  const saveSetting = async (key: string, value: string) => {
    const res = await fetch("/api/admin/operations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Permission denied", description: d.error });
      return;
    }
    toast({ type: "success", title: `Saved ${key}` });
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">
          Analytics, Roles, Platform Settings &amp; Audit Logs
        </h1>

        {loading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="p-6">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Members by Nepal Province</h2>
                <div className="mt-4 space-y-2.5">
                  {provinceAnalytics.map((p) => (
                    <div key={p.province} className="flex items-center justify-between rounded-xl bg-[#FAF6ED] px-4 py-2.5 text-sm">
                      <span>{p.province}</span>
                      <Badge variant="maroon">{p.count} profiles</Badge>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Broadcast Notification</h2>
                <form onSubmit={sendBroadcast} className="mt-4 space-y-3">
                  <Input
                    label="Announcement Title"
                    required
                    value={broadcast.title}
                    onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })}
                    placeholder="e.g. Dashain Verification Drive"
                  />
                  <Textarea
                    label="Message"
                    required
                    rows={3}
                    value={broadcast.body}
                    onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })}
                  />
                  <Button type="submit" variant="primary">Send to All Active Members</Button>
                </form>
              </Card>
            </div>

            {adminUsers.length > 0 && (
              <Card className="p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Admin Role Management (Super Admin)</h2>
                <form onSubmit={createAdmin} className="grid gap-3 sm:grid-cols-4 items-end">
                  <Input
                    label="Admin Email"
                    type="email"
                    required
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  />
                  <Input
                    label="Password"
                    type="password"
                    required
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                  />
                  <Select
                    label="Role"
                    value={newAdmin.adminRole}
                    onChange={(e) => setNewAdmin({ ...newAdmin, adminRole: e.target.value })}
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="moderator">Moderator</option>
                    <option value="support">Support</option>
                  </Select>
                  <Button type="submit" variant="gold">Add Admin</Button>
                </form>

                <div className="space-y-2 pt-2">
                  {adminUsers.map((a) => (
                    <div key={a.user_id} className="flex items-center justify-between rounded-xl border border-[#EDE3D3] px-4 py-2.5 text-sm">
                      <span>{a.email} <span className="text-xs text-[#302A28]/60">({a.department})</span></span>
                      <Badge variant="maroon">{a.admin_role}</Badge>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Platform Settings</h2>
              <div className="space-y-3">
                {settings.map((s, idx) => (
                  <div key={s.key} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <Input
                      label={`${s.key} — ${s.description}`}
                      value={s.value}
                      onChange={(e) => {
                        const copy = [...settings];
                        copy[idx] = { ...s, value: e.target.value };
                        setSettings(copy);
                      }}
                    />
                    <Button size="sm" variant="outline" onClick={() => saveSetting(s.key, s.value)}>
                      Save
                    </Button>
                  </div>
                ))}
              </div>
            </Card>

            {auditLogs.length > 0 && (
              <Card className="overflow-x-auto p-6">
                <h2 className="mb-4 font-serif text-xl font-bold text-[#702C3B]">Security &amp; Audit Logs</h2>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EDE3D3] uppercase text-[#302A28]/60">
                      <th className="py-2">Time</th>
                      <th className="py-2">Actor</th>
                      <th className="py-2">Action</th>
                      <th className="py-2">Target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((l) => (
                      <tr key={l.id} className="border-b border-[#EDE3D3]/60">
                        <td className="py-2">{new Date(l.created_at).toLocaleString()}</td>
                        <td className="py-2">{l.actor_email ?? "system"} ({l.actor_role ?? "sys"})</td>
                        <td className="py-2 font-mono font-semibold text-[#702C3B]">{l.action}</td>
                        <td className="py-2">{l.target_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
