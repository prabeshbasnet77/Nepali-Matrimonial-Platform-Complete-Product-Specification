"use client";

import React, { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DhakaDivider } from "@/components/CulturalMotifs";
import { Card, Input, Skeleton } from "@/components/ui";
import { ChevronDown, Search } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface FaqItem {
  id: string;
  category: string;
  question_en: string;
  question_ne: string;
  answer_en: string;
  answer_ne: string;
}

export default function FaqsPage() {
  const { lang } = useLanguage();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/content?type=faqs")
      .then((r) => r.json())
      .then((d) => {
        setFaqs(d.faqs ?? []);
        if (d.faqs?.[0]) setOpenId(d.faqs[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = faqs.filter((f) => {
    const text = `${f.question_en} ${f.question_ne} ${f.answer_en} ${f.answer_ne}`.toLowerCase();
    return text.includes(q.trim().toLowerCase());
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-[#702C3B]">
              Frequently Asked Questions
            </h1>
            <p className="mt-2 text-sm text-[#302A28]/75">
              Answers about profile verification, privacy controls, family accounts, and NPR payments.
            </p>
            <DhakaDivider className="mx-auto mt-6 max-w-xs" />
          </div>

          <div className="relative mt-8">
            <Search className="absolute top-3.5 left-3.5 h-4 w-4 text-[#702C3B]/60" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search questions (e.g. verification, privacy, eSewa)..."
              className="pl-10"
            />
          </div>

          <div className="mt-8 space-y-3">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : filtered.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[#302A28]/70">
                No FAQs match your search query.
              </Card>
            ) : (
              filtered.map((f) => {
                const open = openId === f.id;
                return (
                  <Card key={f.id} className={`overflow-hidden transition-colors ${open ? "border-[#C5A15A]/60" : ""}`}>
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : f.id)}
                      className="flex w-full items-center justify-between px-6 py-4 text-left cursor-pointer"
                    >
                      <span className="font-serif text-base font-semibold text-[#302A28]">
                        {lang === "ne" ? f.question_ne : f.question_en}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#702C3B] transition-transform duration-300 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div className="accordion-panel" data-open={open}>
                      <div className="accordion-inner">
                        <div className="border-t border-[#EDE3D3] bg-[#FAF6ED]/65 px-6 py-4 text-sm leading-relaxed text-[#302A28]/85">
                          {lang === "ne" ? f.answer_ne : f.answer_en}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
