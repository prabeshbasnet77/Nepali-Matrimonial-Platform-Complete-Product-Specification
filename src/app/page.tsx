import React from "react";
import { query } from "@/db";
import { getSessionUser } from "@/lib/auth";
import { searchProfiles } from "@/lib/matching";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const viewer = await getSessionUser();
  const [featuredRes, plansRes, storiesRes, faqsRes] = await Promise.all([
    searchProfiles({ verifiedOnly: true, limit: 4 }, viewer),
    query<{
      id: string;
      code: string;
      name_en: string;
      name_ne: string;
      description_en: string;
      description_ne: string;
      price_npr: number;
      duration_days: number;
      features_json: string;
    }>("SELECT * FROM membership_plans WHERE is_active = TRUE ORDER BY price_npr ASC"),
    query<{
      id: string;
      couple_names: string;
      location: string;
      marriage_date: string;
      story_en: string;
      story_ne: string;
      quote_en: string | null;
      quote_ne: string | null;
      photo_url: string;
    }>("SELECT * FROM success_stories WHERE is_published = TRUE ORDER BY is_featured DESC LIMIT 2"),
    query<{
      id: string;
      question_en: string;
      question_ne: string;
      answer_en: string;
      answer_ne: string;
    }>("SELECT * FROM faqs WHERE is_published = TRUE ORDER BY sort_order ASC LIMIT 4"),
  ]);

  return (
    <HomeClient
      featuredProfiles={featuredRes.profiles}
      plans={plansRes.rows}
      stories={storiesRes.rows}
      faqs={faqsRes.rows}
      user={viewer ? { id: viewer.id, email: viewer.email, role: viewer.role } : null}
    />
  );
}
