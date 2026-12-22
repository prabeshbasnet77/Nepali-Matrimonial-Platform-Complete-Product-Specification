"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, User, ShieldCheck, LogOut, LayoutDashboard } from "lucide-react";
import { KalashCrest } from "./CulturalMotifs";
import { LanguageSwitcher, useLanguage } from "./LanguageProvider";
import { Button } from "./ui";

export interface SessionUserSummary {
  id: string;
  email: string;
  role: "member" | "super_admin" | "moderator" | "support";
  fullName?: string;
}

export function Navbar({ initialUser }: { initialUser?: SessionUserSummary | null }) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<SessionUserSummary | null>(initialUser ?? null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.user) setUser(data.user);
        else if (active && !data?.user) setUser(null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/", label: t("navHome") },
    { href: "/search", label: t("navSearch") },
    { href: "/how-it-works", label: t("navHowItWorks") },
    { href: "/membership", label: t("navMembership") },
    { href: "/success-stories", label: t("navStories") },
    { href: "/about", label: t("navAbout") },
    { href: "/contact", label: t("navContact") },
  ];

  const isAdmin = user && user.role !== "member";

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 backdrop-blur-md ${
        scrolled
          ? "border-[#C5A15A]/35 bg-[#FAF6ED]/98 shadow-md shadow-[#702C3B]/5"
          : "border-[#EDE3D3] bg-[#FAF6ED]/90"
      }`}
    >
      <div className="dhaka-border-top w-full" />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <KalashCrest className="h-10 w-10 shrink-0" />
          <div>
            <span className="block font-serif text-xl font-bold tracking-tight text-[#702C3B]">
              {t("brandName")}
            </span>
            <span className="hidden text-[11px] tracking-wide text-[#302A28]/70 sm:block">
              {t("tagline")}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#702C3B] underline decoration-[#C5A15A] decoration-2 underline-offset-8"
                    : "text-[#302A28]/80 hover:text-[#702C3B]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher compact />
          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link href="/admin">
                  <Button variant="gold" size="sm">
                    <ShieldCheck className="h-4 w-4" />
                    {t("navAdmin")}
                  </Button>
                </Link>
              )}
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  {t("navDashboard")}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} title={t("navLogout")}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4" />
                  {t("navLogin")}
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  {t("navRegister")}
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-xl border border-[#EDE3D3] bg-white p-2 text-[#702C3B] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EDE3D3] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  pathname === link.href
                    ? "bg-[#FAF6ED] text-[#702C3B]"
                    : "text-[#302A28] hover:bg-[#FAF6ED]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#EDE3D3] pt-3">
              {user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      <Button variant="gold" className="w-full">
                        {t("navAdmin")}
                      </Button>
                    </Link>
                  )}
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" className="w-full">
                      {t("navDashboard")}
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    {t("navLogout")}
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      {t("navLogin")}
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" className="w-full">
                      {t("navRegister")}
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
