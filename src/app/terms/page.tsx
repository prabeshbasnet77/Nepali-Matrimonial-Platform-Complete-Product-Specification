import React from "react";
import { queryOne } from "@/db";
import { CmsPageView } from "@/components/CmsPageView";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const page = await queryOne<{
    title_en: string;
    title_ne: string;
    content_en: string;
    content_ne: string;
  }>("SELECT title_en, title_ne, content_en, content_ne FROM cms_pages WHERE slug = 'terms'");

  return (
    <CmsPageView
      titleEn={page?.title_en ?? "Terms and Conditions"}
      titleNe={page?.title_ne ?? "नियम र सर्तहरू"}
      contentEn={page?.content_en ?? ""}
      contentNe={page?.content_ne ?? ""}
      subtitle="Community guidelines for respectful, genuine matrimonial connections."
    />
  );
}
