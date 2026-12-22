"use client";

import React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { Card } from "./ui";
import { DhakaDivider } from "./CulturalMotifs";
import { useLanguage } from "./LanguageProvider";

export function CmsPageView({
  titleEn,
  titleNe,
  contentEn,
  contentNe,
  subtitle,
  children,
}: {
  titleEn: string;
  titleNe: string;
  contentEn: string;
  contentNe: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  const { lang } = useLanguage();
  const title = lang === "ne" ? titleNe : titleEn;
  const content = lang === "ne" ? contentNe : contentEn;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-[#702C3B]">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-[#302A28]/70">{subtitle}</p>}
            <DhakaDivider className="mx-auto mt-6 max-w-xs" />
          </div>

          <Card className="relative mt-10 p-8 sm:p-10 animate-fade-up">
            <div className="space-y-5 text-base leading-relaxed text-[#302A28]/85 whitespace-pre-line">
              {content}
            </div>
            {children}
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
