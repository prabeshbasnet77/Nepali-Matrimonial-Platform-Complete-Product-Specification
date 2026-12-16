import React from "react";
import Link from "next/link";
import { queryOne } from "@/db";
import { CmsPageView } from "@/components/CmsPageView";
import { Button } from "@/components/ui";
import { ShieldCheck, Users, HeartHandshake } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const page = await queryOne<{
    title_en: string;
    title_ne: string;
    content_en: string;
    content_ne: string;
  }>("SELECT title_en, title_ne, content_en, content_ne FROM cms_pages WHERE slug = 'about'");

  return (
    <CmsPageView
      titleEn={page?.title_en ?? "About Sajilo Milan"}
      titleNe={page?.title_ne ?? "सजिलो मिलनको बारेमा"}
      contentEn={page?.content_en ?? ""}
      contentNe={page?.content_ne ?? ""}
      subtitle="Honoring Nepali marriage traditions with verified trust and family dignity."
    >
      <div className="mt-10 grid gap-6 border-t border-[#EDE3D3] pt-8 sm:grid-cols-3">
        <div className="rounded-xl bg-[#FAF6ED] p-4">
          <ShieldCheck className="h-6 w-6 text-[#702C3B]" />
          <h3 className="mt-2 font-serif font-semibold text-[#302A28]">Verified Identity</h3>
          <p className="mt-1 text-xs text-[#302A28]/75">
            Government ID verification reviewed privately by trained moderators.
          </p>
        </div>
        <div className="rounded-xl bg-[#FAF6ED] p-4">
          <Users className="h-6 w-6 text-[#702C3B]" />
          <h3 className="mt-2 font-serif font-semibold text-[#302A28]">Family Participation</h3>
          <p className="mt-1 text-xs text-[#302A28]/75">
            Designed equally for young professionals and parents guiding their family search.
          </p>
        </div>
        <div className="rounded-xl bg-[#FAF6ED] p-4">
          <HeartHandshake className="h-6 w-6 text-[#702C3B]" />
          <h3 className="mt-2 font-serif font-semibold text-[#302A28]">Cultural Respect</h3>
          <p className="mt-1 text-xs text-[#302A28]/75">
            Supports all 7 provinces, diverse communities, and global Nepali families.
          </p>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <Link href="/register"><Button variant="primary">Create Your Profile</Button></Link>
        <Link href="/search"><Button variant="outline">Browse Profiles</Button></Link>
      </div>
    </CmsPageView>
  );
}
