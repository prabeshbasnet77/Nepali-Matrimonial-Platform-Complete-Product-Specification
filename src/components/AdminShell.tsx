"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  CreditCard,
  FileText,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { KalashCrest } from "./CulturalMotifs";
import { Badge } from "./ui";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [admin, setAdmin] = useState<{ email: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d?.user || d.user.role === "member") {
          router.push("/login");
          return;
        }
        setAdmin(d.user);
      })
      .catch(() => router.push("/login"));
  }, [router]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "User Management", icon: Users },
    { href: "/admin/verifications", label: "ID Verifications", icon: BadgeCheck },
    { href: "/admin/moderation", label: "Moderation & Support", icon: Flag },
    { href: "/admin/payments", label: "Payments & Plans", icon: CreditCard },
    { href: "/admin/content", label: "Content Management", icon: FileText },
    { href: "/admin/operations", label: "Roles, Settings & Audit", icon: Settings },
  ];

  const Sidebar = (
    <div className="flex h-full flex-col justify-between bg-[#302A28] p-4 text-[#FAF6ED]">
      <div>
        <Link href="/admin" className="flex items-center gap-2.5 border-b border-white/10 pb-4">
          <KalashCrest className="h-9 w-9 shrink-0" />
          <div>
            <span className="block font-serif text-lg font-bold text-white">Sajilo Milan</span>
            <Badge variant="gold" className="mt-0.5 text-[10px] uppercase">
              {admin?.role?.replace("_", " ") ?? "Admin"}
            </Badge>
          </div>
        </Link>

        <nav className="mt-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#702C3B] text-white"
                    : "text-[#EDE3D3]/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-[#C5A15A]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/"
          className="block rounded-xl bg-white/10 px-3 py-2 text-center text-xs font-medium text-[#FAF6ED] hover:bg-white/20"
        >
          View Public Website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-950/50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF6ED]">
      <div className="dhaka-border-top w-full" />
      <div className="flex">
        <aside className="hidden w-64 shrink-0 lg:block min-h-screen">
          <div className="sticky top-0 h-screen overflow-y-auto">{Sidebar}</div>
        </aside>

        <div className="flex flex-1 flex-col min-w-0">
          <header className="flex items-center justify-between border-b border-[#EDE3D3] bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[#EDE3D3] p-2 text-[#702C3B] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#702C3B]" />
                <span className="font-serif text-base font-bold text-[#702C3B]">Admin Operations Portal</span>
              </div>
            </div>
            <span className="text-xs text-[#302A28]/70">{admin?.email}</span>
          </header>

          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex bg-[#302A28]/50 lg:hidden">
              <div className="relative h-full w-72 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="absolute top-3 right-3 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
                {Sidebar}
              </div>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
