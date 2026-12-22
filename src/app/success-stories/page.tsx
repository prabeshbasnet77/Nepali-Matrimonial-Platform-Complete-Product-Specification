import React from "react";
import Link from "next/link";
import { query } from "@/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DhakaDivider } from "@/components/CulturalMotifs";
import { Badge, Button, Card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SuccessStoriesPage() {
  const res = await query<{
    id: string;
    couple_names: string;
    location: string;
    marriage_date: string;
    story_en: string;
    quote_en: string | null;
    photo_url: string;
  }>("SELECT * FROM success_stories WHERE is_published = TRUE ORDER BY is_featured DESC, created_at DESC");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-[#702C3B]">Success Stories</h1>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#302A28]/75">
              Celebrating Nepali couples and families who found lifelong harmony through Sajilo Milan.
            </p>
            <DhakaDivider className="mx-auto mt-6 max-w-xs" />
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {res.rows.map((story) => (
              <Card key={story.id} className="card-editorial-hover group overflow-hidden">
                <div className="overflow-hidden">
                  <img
                    src={story.photo_url}
                    alt={story.couple_names}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7">
                  <div className="flex items-center justify-between">
                    <Badge variant="gold">{story.marriage_date}</Badge>
                    <span className="text-xs font-medium text-[#302A28]/60">{story.location}</span>
                  </div>
                  <h2 className="mt-3 font-serif text-2xl font-bold text-[#702C3B]">
                    {story.couple_names}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#302A28]/85">{story.story_en}</p>
                  {story.quote_en && (
                    <blockquote className="mt-4 border-l-2 border-[#C5A15A] pl-3 font-serif text-sm italic text-[#702C3B]">
                      &ldquo;{story.quote_en}&rdquo;
                    </blockquote>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-[#EDE3D3] bg-white p-8 text-center">
            <h3 className="font-serif text-2xl font-bold text-[#702C3B]">
              Begin Your Family&apos;s Next Chapter
            </h3>
            <p className="mt-2 text-sm text-[#302A28]/75">
              Join verified members across Kathmandu, Pokhara, Chitwan, Biratnagar, and worldwide.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link href="/register"><Button variant="primary">Create Free Profile</Button></Link>
              <Link href="/search"><Button variant="outline">Browse Matches</Button></Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
