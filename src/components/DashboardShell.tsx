"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Crown,
  Edit3,
  Eye,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Send,
  Settings,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { KalashCrest } from "./CulturalMotifs";
import { LanguageSwitcher, useLanguage } from "./LanguageProvider";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{
    fullName?: string;
    email?: string;
    planCode?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d?.user) {
          router.push("/login");
          return;
        }
        setUser(d.user);
      })
      .catch(() => router.push("/login"));
  }, [router]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  const navItems = [
    { href: "/dashboard", label: t("dashOverview"), icon: LayoutDashboard },
    { href: "/dashboard/profile", label: t("dashMyProfile"), icon: User },
    { href: "/dashboard/edit-profile", label: t("dashEditProfile"), icon: Edit3 },
    { href: "/dashboard/matches", label: t("dashDiscover"), icon: Sparkles },
    { href: "/dashboard/shortlisted", label: t("dashShortlisted"), icon: Bookmark },
    { href: "/dashboard/interests-received", label: t("dashInterestsReceived"), icon: HeartHandshake },
    { href: "/dashboard/interests-sent", label: t("dashInterestsSent"), icon: Send },
    { href: "/dashboard/visitors", label: t("dashVisitors"), icon: Eye },
    { href: "/dashboard/messages", label: t("dashMessages"), icon: MessageCircle },
    { href: "/dashboard/notifications", label: t("dashNotifications"), icon: Bell },
    { href: "/dashboard/membership", label: t("dashMembership"), icon: Crown },
    { href: "/dashboard/settings", label: t("dashSettings"), icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white p-4">
      <div>
        <Link href="/" className="flex items-center gap-2.5 border-b border-[#EDE3D3] pb-4">
          <KalashCrest className="h-9 w-9 shrink-0" />
          <div>
            <span className="block font-serif text-lg font-bold text-[#702C3B]">{t("brandName")}</span>
            <span className="block text-[11px] text-[#C5A15A] font-semibold">
              {user?.planCode ?? "FREE"} Member
            </span>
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
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#702C3B] text-white"
                    : "text-[#302A28]/80 hover:bg-[#FAF6ED] hover:text-[#702C3B]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-[#EDE3D3] pt-4 space-y-2">
        <Link
          href="/search"
          className="block rounded-xl bg-[#FAF6ED] px-3 py-2 text-center text-xs font-semibold text-[#702C3B] hover:bg-[#EDE3D3]"
        >
          Browse Public Search
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EDE3D3] px-3 py-2 text-xs font-medium text-[#9B3038] hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> {t("navLogout")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF6ED]">
      <div className="dhaka-border-top w-full" />
      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#EDE3D3] bg-white lg:block min-h-screen">
          <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
        </aside>

        {/* Mobile Header */}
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
              <div>
                <p className="text-xs text-[#302A28]/60">Member Portal</p>
                <p className="font-serif text-base font-bold text-[#702C3B]">
                  {user?.fullName ?? "Namaste"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSwitcher compact />
              <Link href="/dashboard/notifications" className="rounded-full bg-[#FAF6ED] p-2 text-[#702C3B]">
                <Bell className="h-4 w-4" />
              </Link>
            </div>
          </header>

          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex bg-[#302A28]/50 lg:hidden">
              <div className="relative h-full w-72 bg-white shadow-2xl overflow-y-auto">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="absolute top-3 right-3 rounded-lg p-1.5 text-[#302A28]"
                >
                  <X className="h-5 w-5" />
                </button>
                {SidebarContent}
              </div>
            </div>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
