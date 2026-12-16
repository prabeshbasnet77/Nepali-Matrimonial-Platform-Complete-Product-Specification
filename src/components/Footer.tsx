"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { KalashCrest } from "./CulturalMotifs";
import { useLanguage } from "./LanguageProvider";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[#C5A15A]/30 bg-[#302A28] text-[#FAF6ED]">
      <div className="dhaka-border-top w-full" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <KalashCrest className="h-10 w-10" />
              <div>
                <h3 className="font-serif text-xl font-bold text-white">{t("brandName")}</h3>
                <p className="text-xs text-[#C5A15A]">{t("tagline")}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#EDE3D3]/80">
              {t("footerTagline")}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#C5A15A]/40 bg-[#702C3B]/60 px-3 py-1 text-xs text-[#DFC388]">
              <ShieldCheck className="h-3.5 w-3.5" />
              ID-Verified Family Matchmaking
            </div>
          </div>

          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#C5A15A]">
              Explore
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE3D3]/85">
              <li><Link href="/search" className="hover:text-[#C5A15A]">{t("navSearch")}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#C5A15A]">{t("navHowItWorks")}</Link></li>
              <li><Link href="/membership" className="hover:text-[#C5A15A]">{t("navMembership")}</Link></li>
              <li><Link href="/success-stories" className="hover:text-[#C5A15A]">{t("navStories")}</Link></li>
              <li><Link href="/faqs" className="hover:text-[#C5A15A]">{t("navFaqs")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#C5A15A]">
              Trust & Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EDE3D3]/85">
              <li><Link href="/about" className="hover:text-[#C5A15A]">{t("navAbout")}</Link></li>
              <li><Link href="/contact" className="hover:text-[#C5A15A]">{t("navContact")}</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#C5A15A]">{t("privacyPolicy")}</Link></li>
              <li><Link href="/terms" className="hover:text-[#C5A15A]">{t("termsConditions")}</Link></li>
              <li><Link href="/register" className="hover:text-[#C5A15A]">{t("navRegister")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-sm font-semibold uppercase tracking-wider text-[#C5A15A]">
              Kathmandu Heritage Office
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#EDE3D3]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15A]" />
                <span>Jhamsikhel, Lalitpur-3 &amp; Durbar Marg, Kathmandu, Nepal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C5A15A]" />
                <span>+977-1-5520900 (Sun–Fri, 10 AM – 6 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C5A15A]" />
                <span>namaste@sajilomilan.com.np</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#EDE3D3]/15 pt-6 text-xs text-[#EDE3D3]/65 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Sajilo Milan Matrimony Pvt. Ltd. All rights reserved.</p>
          <p>Payments supported in NPR via eSewa, Khalti &amp; Verified Bank Transfer</p>
        </div>
      </div>
    </footer>
  );
}
