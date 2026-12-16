"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { Button, Card, Input, Modal, Select, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Lock, ShieldAlert, Trash2 } from "lucide-react";

export default function SettingsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [privacy, setPrivacy] = useState({
    profile_visibility: "all_members",
    photo_visibility: "all_members",
    contact_visibility: "accepted_interests",
  });
  const [blockedUsers, setBlockedUsers] = useState<
    Array<{ blocked_user_id: string; full_name: string | null; profile_code: string | null }>
  >([]);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/member/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.privacy) setPrivacy(d.privacy);
        setBlockedUsers(d.blockedUsers ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const savePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/member/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "privacy",
        profileVisibility: privacy.profile_visibility,
        photoVisibility: privacy.photo_visibility,
        contactVisibility: privacy.contact_visibility,
      }),
    });
    if (res.ok) toast({ type: "success", title: "Privacy preferences updated" });
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/member/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "password", ...passwords }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Password update failed", description: d.error });
      return;
    }
    setPasswords({ currentPassword: "", newPassword: "" });
    toast({ type: "success", title: "Password changed successfully" });
  };

  const unblock = async (targetUserId: string) => {
    await fetch("/api/member/safety", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "unblock", targetUserId }),
    });
    toast({ type: "info", title: "Member unblocked" });
    load();
  };

  const deleteAccount = async () => {
    const res = await fetch("/api/member/settings", { method: "DELETE" });
    if (res.ok) {
      toast({ type: "info", title: "Account deleted" });
      router.push("/");
    }
  };

  return (
    <DashboardShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Privacy &amp; Account Settings</h1>

        {loading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <>
            <Card className="p-6">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#702C3B]">
                <Lock className="h-5 w-5" /> Profile, Photo &amp; Contact Visibility
              </h2>
              <form onSubmit={savePrivacy} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Select
                    label="Profile Visibility"
                    value={privacy.profile_visibility}
                    onChange={(e) => setPrivacy({ ...privacy, profile_visibility: e.target.value })}
                  >
                    <option value="all_members">All Members</option>
                    <option value="verified_only">Verified Members Only</option>
                    <option value="hidden">Hidden (Temporarily Pause)</option>
                  </Select>
                  <Select
                    label="Photo Visibility"
                    value={privacy.photo_visibility}
                    onChange={(e) => setPrivacy({ ...privacy, photo_visibility: e.target.value })}
                  >
                    <option value="all_members">All Members</option>
                    <option value="connected_only">Accepted Connections Only</option>
                    <option value="verified_only">ID-Verified Members Only</option>
                  </Select>
                  <Select
                    label="Contact Visibility"
                    value={privacy.contact_visibility}
                    onChange={(e) => setPrivacy({ ...privacy, contact_visibility: e.target.value })}
                  >
                    <option value="accepted_interests">Accepted Interests Only</option>
                    <option value="premium_only">Accepted + Premium Members</option>
                    <option value="private">Always Private</option>
                  </Select>
                </div>
                <Button type="submit" variant="primary">Save Privacy Settings</Button>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Change Password</h2>
              <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-2">
                <Input
                  label="Current Password"
                  type="password"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                />
                <Input
                  label="New Password (8+ chars)"
                  type="password"
                  required
                  minLength={8}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                />
                <div className="sm:col-span-2">
                  <Button type="submit" variant="outline">Update Password</Button>
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#702C3B]">
                <ShieldAlert className="h-5 w-5" /> Blocked Members
              </h2>
              {blockedUsers.length === 0 ? (
                <p className="mt-2 text-sm text-[#302A28]/70">You have not blocked any members.</p>
              ) : (
                <div className="mt-4 space-y-2">
                  {blockedUsers.map((b) => (
                    <div key={b.blocked_user_id} className="flex items-center justify-between rounded-xl border border-[#EDE3D3] px-4 py-2.5 text-sm">
                      <span>{b.full_name ?? "Member"} ({b.profile_code ?? b.blocked_user_id})</span>
                      <Button size="sm" variant="outline" onClick={() => unblock(b.blocked_user_id)}>
                        Unblock
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="border-rose-200 bg-rose-50/40 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#9B3038]">Delete Account</h2>
                <p className="text-xs text-[#302A28]/75">
                  Permanently hide your profile and deactivate your account.
                </p>
              </div>
              <Button variant="danger" onClick={() => setDeleteConfirm(true)}>
                <Trash2 className="h-4 w-4" /> Delete My Account
              </Button>
            </Card>
          </>
        )}
      </div>

      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Confirm Account Deletion">
        <p className="text-sm text-[#302A28]/80">
          Are you sure you wish to delete your Sajilo Milan account? Your profile will immediately be hidden and your session terminated.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteConfirm(false)}>Cancel</Button>
          <Button variant="danger" onClick={deleteAccount}>Yes, Delete Account</Button>
        </div>
      </Modal>
    </DashboardShell>
  );
}
