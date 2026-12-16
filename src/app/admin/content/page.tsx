"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { Button, Card, Input, Skeleton, Textarea } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Plus, Trash2 } from "lucide-react";

export default function AdminContentPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stories, setStories] = useState<Array<{ id: string; couple_names: string; location: string; marriage_date: string }>>([]);
  const [faqs, setFaqs] = useState<Array<{ id: string; question_en: string; answer_en: string }>>([]);
  const [pages, setPages] = useState<Array<{ slug: string; title_en: string; title_ne: string; content_en: string; content_ne: string }>>([]);
  const [newFaq, setNewFaq] = useState({ questionEn: "", answerEn: "" });
  const [newStory, setNewStory] = useState({ coupleNames: "", location: "", marriageDate: "", storyEn: "" });

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((d) => {
        setStories(d.stories ?? []);
        setFaqs(d.faqs ?? []);
        setPages(d.pages ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq", ...newFaq }),
    });
    if (res.ok) {
      setNewFaq({ questionEn: "", answerEn: "" });
      toast({ type: "success", title: "FAQ Published" });
      load();
    }
  };

  const addStory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "story", ...newStory }),
    });
    if (res.ok) {
      setNewStory({ coupleNames: "", location: "", marriageDate: "", storyEn: "" });
      toast({ type: "success", title: "Success Story Published" });
      load();
    }
  };

  const savePage = async (page: { slug: string; title_en: string; title_ne: string; content_en: string; content_ne: string }) => {
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "page",
        slug: page.slug,
        titleEn: page.title_en,
        titleNe: page.title_ne,
        contentEn: page.content_en,
        contentNe: page.content_ne,
      }),
    });
    if (res.ok) toast({ type: "success", title: `Updated /${page.slug}` });
  };

  const removeItem = async (kind: "delete_faq" | "delete_story", id: string) => {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id }),
    });
    load();
  };

  return (
    <AdminShell>
      <div className="space-y-8">
        <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Content Management (CMS)</h1>

        {loading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              {/* FAQs */}
              <Card className="p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">FAQs</h2>
                <form onSubmit={addFaq} className="space-y-3 border-b border-[#EDE3D3] pb-4">
                  <Input
                    label="Question (EN)"
                    required
                    value={newFaq.questionEn}
                    onChange={(e) => setNewFaq({ ...newFaq, questionEn: e.target.value })}
                  />
                  <Textarea
                    label="Answer (EN)"
                    required
                    rows={2}
                    value={newFaq.answerEn}
                    onChange={(e) => setNewFaq({ ...newFaq, answerEn: e.target.value })}
                  />
                  <Button type="submit" size="sm"><Plus className="h-4 w-4" /> Add FAQ</Button>
                </form>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {faqs.map((f) => (
                    <div key={f.id} className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF6ED] p-3 text-xs">
                      <div>
                        <p className="font-semibold">{f.question_en}</p>
                        <p className="text-[#302A28]/70 mt-0.5">{f.answer_en}</p>
                      </div>
                      <button type="button" onClick={() => removeItem("delete_faq", f.id)} className="text-[#9B3038] cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Success Stories */}
              <Card className="p-6 space-y-4">
                <h2 className="font-serif text-xl font-bold text-[#702C3B]">Success Stories</h2>
                <form onSubmit={addStory} className="space-y-3 border-b border-[#EDE3D3] pb-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      label="Couple Names"
                      required
                      value={newStory.coupleNames}
                      onChange={(e) => setNewStory({ ...newStory, coupleNames: e.target.value })}
                      placeholder="Suman & Rekha"
                    />
                    <Input
                      label="Location"
                      required
                      value={newStory.location}
                      onChange={(e) => setNewStory({ ...newStory, location: e.target.value })}
                      placeholder="Kathmandu & Pokhara"
                    />
                  </div>
                  <Input
                    label="Marriage Date"
                    required
                    value={newStory.marriageDate}
                    onChange={(e) => setNewStory({ ...newStory, marriageDate: e.target.value })}
                    placeholder="Baisakh 2083"
                  />
                  <Textarea
                    label="Story"
                    required
                    rows={2}
                    value={newStory.storyEn}
                    onChange={(e) => setNewStory({ ...newStory, storyEn: e.target.value })}
                  />
                  <Button type="submit" size="sm"><Plus className="h-4 w-4" /> Publish Story</Button>
                </form>
                <div className="space-y-2">
                  {stories.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-xl bg-[#FAF6ED] p-3 text-xs">
                      <span><strong>{s.couple_names}</strong> ({s.location})</span>
                      <button type="button" onClick={() => removeItem("delete_story", s.id)} className="text-[#9B3038] cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Static Pages */}
            <Card className="p-6 space-y-6">
              <h2 className="font-serif text-xl font-bold text-[#702C3B]">Static Pages (About, Privacy Policy, Terms)</h2>
              {pages.map((pg, idx) => (
                <div key={pg.slug} className="space-y-3 rounded-xl border border-[#EDE3D3] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase text-[#702C3B]">/{pg.slug}</span>
                    <Button size="sm" onClick={() => savePage(pg)}>Save /{pg.slug}</Button>
                  </div>
                  <Textarea
                    label="Content (English)"
                    rows={4}
                    value={pg.content_en}
                    onChange={(e) => {
                      const next = [...pages];
                      next[idx] = { ...pg, content_en: e.target.value };
                      setPages(next);
                    }}
                  />
                </div>
              ))}
            </Card>
          </>
        )}
      </div>
    </AdminShell>
  );
}
