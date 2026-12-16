import React from "react";
import { queryOne } from "@/db";
import { CmsPageView } from "@/components/CmsPageView";

export const dynamic = "force-dynamic";

export default async function PrivacyPolicyPage() {
  const page = await queryOne<{
    title_en: string;
    title_ne: string;
    content_en: string;
    content_ne: string;
    updated_at: string;
  }>("SELECT title_en, title_ne, content_en, content_ne, updated_at::text FROM cms_pages WHERE slug = 'privacy-policy'");

  return (
    <CmsPageView
      titleEn={page?.title_en ?? "Privacy Policy"}
      titleNe={page?.title_ne ?? "गोपनीयता नीति"}
      contentEn={page?.content_en ?? ""}
      contentNe={page?.content_ne ?? ""}
      subtitle="Your family privacy and verification records are safeguarded at every layer."
    />
  );
}
