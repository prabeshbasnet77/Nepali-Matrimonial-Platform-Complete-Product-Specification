"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  HeartHandshake,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Navbar, SessionUserSummary } from "./Navbar";
import { Footer } from "./Footer";
import { DhakaDivider, MandalaWatermark, ToranaCorner } from "./CulturalMotifs";
import { ProfileCard } from "./ProfileCard";
import { Reveal } from "./Reveal";
import { Badge, Button, Card, Select } from "./ui";
import { useLanguage } from "./LanguageProvider";
import { NEPAL_PROVINCES, RELIGIONS } from "@/lib/nepal-data";
import type { PublicProfileCard } from "@/lib/matching";

interface PlanRow {
  id: string;
  code: string;
  name_en: string;
  name_ne: string;
  description_en: string;
  description_ne: string;
  price_npr: number;
  duration_days: number;
  features_json: string;
}

interface StoryRow {
  id: string;
  couple_names: string;
  location: string;
  marriage_date: string;
  story_en: string;
  story_ne: string;
  quote_en: string | null;
  quote_ne: string | null;
  photo_url: string;
}

interface FaqRow {
  id: string;
  question_en: string;
  question_ne: string;
  answer_en: string;
  answer_ne: string;
}

export function HomeClient({
  featuredProfiles,
  plans,
  stories,
  faqs,
  user,
}: {
  featuredProfiles: PublicProfileCard[];
  plans: PlanRow[];
  stories: StoryRow[];
  faqs: FaqRow[];
  user: SessionUserSummary | null;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();

  const [gender, setGender] = useState("female");
  const [minAge, setMinAge] = useState("22");
  const [maxAge, setMaxAge] = useState("34");
  const [province, setProvince] = useState("all");
  const [religion, setReligion] = useState("all");
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id ?? null);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams({
      gender,
      minAge,
      maxAge,
      province,
      religion,
    });
    router.push(`/search?${qs.toString()}`);
  };

  const steps = [
    {
      num: "01",
      title: lang === "ne" ? "पारिवारिक वा व्यक्तिगत प्रोफाइल बनाउनुहोस्" : "Create a Dignified Profile",
      desc:
        lang === "ne"
          ? "आफ्नो वा परिवारको सदस्यका लागि शिक्षा, पेशा, संस्कार र प्राथमिकताहरू सहित दर्ता गर्नुहोस्।"
          : "Register for yourself or on behalf of a son, daughter, or sibling with education, career, and family details.",
    },
    {
      num: "02",
      title: lang === "ne" ? "सरकारी परिचयपत्र प्रमाणीकरण" : "Verify Identity & Privacy",
      desc:
        lang === "ne"
          ? "नागरिकता वा राहदानी सुरक्षित रूपमा प्रमाणित गरी फोटो र सम्पर्क गोपनीयता सेट गर्नुहोस्।"
          : "Submit Citizenship or Passport privately to earn the ID Verified badge while keeping contact details protected.",
    },
    {
      num: "03",
      title: lang === "ne" ? "सुहाउँदो जोडी खोज र प्रस्ताव" : "Discover & Send Interests",
      desc:
        lang === "ne"
          ? "प्रदेश, समुदाय, शिक्षा र जीवनशैली अनुसार सुहाउँदो प्रोफाइल छनोट गरी प्रस्ताव पठाउनुहोस्।"
          : "Filter across all 7 provinces, community, profession, and compatibility score to send respectful interest requests.",
    },
    {
      num: "04",
      title: lang === "ne" ? "परिवारसहित सुरक्षित संवाद" : "Connect with Mutual Consent",
      desc:
        lang === "ne"
          ? "प्रस्ताव स्वीकार भएपछि मात्र निजी सन्देशमार्फत पारिवारिक परिचय अगाडि बढाउनुहोस्।"
          : "Once an interest is mutually accepted, exchange thoughtful messages and arrange family introductions.",
    },
  ];

  const pillars = [
    {
      icon: ShieldCheck,
      title: lang === "ne" ? "१००% गोप्य कागजात प्रमाणीकरण" : "Private ID Verification",
      desc: "Moderators manually review Citizenship and Passport documents stored in private encrypted storage.",
    },
    {
      icon: Users,
      title: lang === "ne" ? "परिवार-मैत्री मिलन" : "Built for Nepali Families",
      desc: "Clear indicators for self-managed or parent/sibling-managed profiles with family background details.",
    },
    {
      icon: Lock,
      title: lang === "ne" ? "कठोर गोपनीयता नियन्त्रण" : "Consent-First Privacy",
      desc: "Phone numbers and restricted photos are never exposed publicly without your explicit approval.",
    },
    {
      icon: HeartHandshake,
      title: lang === "ne" ? "मेचीदेखि महाकाली र प्रवास" : "7 Provinces & Global Diaspora",
      desc: "Search seamlessly across Kathmandu, Pokhara, Chitwan, Biratnagar, Butwal, and Nepali families abroad.",
    },
  ];

  const quickShortcuts = [
    { label: lang === "ne" ? "काठमाडौं उपत्यका" : "Kathmandu Valley", href: "/search?province=Bagmati" },
    { label: lang === "ne" ? "पोखरा / गण्डकी" : "Pokhara & Gandaki", href: "/search?province=Gandaki" },
    { label: lang === "ne" ? "प्रमाणित प्रोफाइल मात्र" : "ID-Verified Only", href: "/search?verifiedOnly=true" },
    { label: lang === "ne" ? "चिकित्सक र इन्जिनियर" : "Doctors & Engineers", href: "/search?profession=Doctor" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar initialUser={user} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#EDE3D3] dhaka-subtle-bg">
          {/* Ambient cultural mandala watermark */}
          <MandalaWatermark className="absolute -top-24 -right-24 h-[420px] w-[420px] opacity-25" />
          <MandalaWatermark className="absolute -bottom-32 -left-24 h-[340px] w-[340px] opacity-15" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
            <div className="lg:col-span-6">
              <div className="animate-fade-up">
                <Badge variant="gold" className="mb-5 px-3.5 py-1 text-xs animate-gold-pulse">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("heroBadge")}
                </Badge>
              </div>
              <h1 className="animate-fade-up animate-delay-100 font-serif text-4xl font-bold leading-tight tracking-tight text-[#702C3B] sm:text-5xl lg:text-[3.3rem]">
                {t("heroTitle")}
              </h1>
              <p className="animate-fade-up animate-delay-200 mt-5 max-w-xl text-base leading-relaxed text-[#302A28]/80 sm:text-lg">
                {t("heroSubtitle")}
              </p>
              <div className="animate-fade-up animate-delay-300 mt-8 flex flex-wrap gap-3.5">
                <Link href="/register">
                  <Button variant="primary" size="lg">
                    {t("heroCtaPrimary")}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link href="/search">
                  <Button variant="outline" size="lg">
                    {t("heroCtaSecondary")}
                  </Button>
                </Link>
              </div>
              <div className="animate-fade-up animate-delay-400 mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#302A28]/75">
                <span className="flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-emerald-700" />
                  Government ID Verified
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-[#702C3B]" />
                  Zero Public Contact Leaks
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#C5A15A]" />
                  Self &amp; Family Profiles
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 animate-fade-up animate-delay-200">
              <div className="relative mx-auto max-w-xl">
                <div className="absolute -inset-3 rounded-3xl border border-[#C5A15A]/45 bg-[#EDE3D3]/50 -rotate-1 transition-transform duration-700 hover:rotate-0" />
                <div className="relative overflow-hidden rounded-3xl border-2 border-[#C5A15A]/70 bg-white shadow-2xl">
                  {/* Subtle Newari Torana corner ornaments */}
                  <ToranaCorner position="top-left" className="absolute top-2 left-2 z-10 opacity-90" />
                  <ToranaCorner position="top-right" className="absolute top-2 right-2 z-10 opacity-90" />

                  <div className="overflow-hidden">
                    <img
                      src="/images/hero-nepali-wedding.jpg"
                      alt="Traditional Nepali Wedding Portrait"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-1000 hover:scale-103"
                    />
                  </div>
                  <div className="border-t border-[#EDE3D3] bg-white/95 px-6 py-4 backdrop-blur-xs">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-serif text-sm font-semibold text-[#702C3B]">
                        &ldquo;A harmonious union begins with mutual respect, shared values, and family blessings.&rdquo;
                      </p>
                      <span className="hidden shrink-0 rounded-full border border-[#C5A15A]/45 bg-[#FAF6ED] px-2.5 py-1 text-[10px] font-semibold text-[#702C3B] sm:inline-block">
                        शुभ विवाह
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating heritage trust chip */}
                <div className="animate-float-gentle absolute -bottom-4 -left-4 hidden rounded-2xl border border-[#C5A15A]/60 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-xs sm:flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#702C3B] text-[#DFC388]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-serif font-bold text-[#702C3B]">7 Provinces &amp; Diaspora</p>
                    <p className="text-[11px] text-[#302A28]/70">Kathmandu • Pokhara • Chitwan</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="relative mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 animate-fade-up animate-delay-300">
            <Card className="border-[#C5A15A]/50 bg-white/98 p-6 backdrop-blur-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Search className="h-4 w-4 text-[#702C3B]" />
                  <h2 className="font-serif text-lg font-semibold text-[#702C3B]">
                    {t("quickSearchTitle")}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {quickShortcuts.map((sc) => (
                    <Link
                      key={sc.label}
                      href={sc.href}
                      className="rounded-full border border-[#EDE3D3] bg-[#FAF6ED] px-2.5 py-1 text-[11px] font-medium text-[#702C3B] transition-colors hover:border-[#C5A15A] hover:bg-[#EDE3D3]/60"
                    >
                      {sc.label}
                    </Link>
                  ))}
                </div>
              </div>
              <form onSubmit={handleQuickSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                <Select
                  label={t("lookingFor")}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="female">{t("bride")}</option>
                  <option value="male">{t("groom")}</option>
                  <option value="all">All</option>
                </Select>
                <Select
                  label={t("ageFrom")}
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value)}
                >
                  {Array.from({ length: 25 }, (_, i) => 20 + i).map((a) => (
                    <option key={a} value={a}>{a} yrs</option>
                  ))}
                </Select>
                <Select
                  label={t("ageTo")}
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                >
                  {Array.from({ length: 30 }, (_, i) => 22 + i).map((a) => (
                    <option key={a} value={a}>{a} yrs</option>
                  ))}
                </Select>
                <Select
                  label={t("province")}
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                >
                  <option value="all">{t("allProvinces")}</option>
                  {NEPAL_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {lang === "ne" ? p.nameNe : p.name}
                    </option>
                  ))}
                </Select>
                <Select
                  label={t("religion")}
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                >
                  <option value="all">{t("allReligions")}</option>
                  {RELIGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </Select>
                <div className="flex items-end">
                  <Button type="submit" variant="primary" className="w-full py-2.5">
                    <Search className="h-4 w-4" />
                    {t("searchMatches")}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </section>

        {/* Featured Verified Profiles */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                  Curated &amp; Trusted
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                  {t("featuredTitle")}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#302A28]/75 sm:text-base">
                  {t("featuredSubtitle")}
                </p>
              </div>
              <Link href="/search?verifiedOnly=true">
                <Button variant="outline">
                  {t("viewAllProfiles")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProfiles.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 90}>
                <ProfileCard profile={p} />
              </Reveal>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4">
          <DhakaDivider />
        </div>

        {/* How It Works */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                Simple &amp; Respectful
              </span>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                {t("howItWorksTitle")}
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-[#302A28]/75 sm:text-base">
                {t("howItWorksSubtitle")}
              </p>
            </div>
          </Reveal>

          <div className="relative mt-12">
            {/* Subtle connecting journey line on desktop */}
            <div
              className="pointer-events-none absolute top-11 right-16 left-16 hidden border-t border-dashed border-[#C5A15A]/60 lg:block"
              aria-hidden="true"
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, idx) => (
                <Reveal key={s.num} delay={idx * 90}>
                  <Card className="card-editorial-hover relative h-full p-6">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A15A]/60 bg-[#FAF6ED] font-serif text-sm font-bold text-[#702C3B]">
                        {s.num}
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C5A15A]" />
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#702C3B]">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#302A28]/75">{s.desc}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="border-y border-[#EDE3D3] bg-[#EDE3D3]/40 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center">
                <h2 className="font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                  {t("whyChooseTitle")}
                </h2>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 80}>
                    <Card className="card-editorial-hover group h-full p-6">
                      <div className="inline-flex rounded-xl bg-[#702C3B]/10 p-3 text-[#702C3B] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#702C3B] group-hover:text-[#DFC388]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-serif text-lg font-bold text-[#302A28]">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#302A28]/75">{item.desc}</p>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Success Stories */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                  Blessed Unions
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                  {t("storiesTitle")}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#302A28]/75 sm:text-base">
                  {t("storiesSubtitle")}
                </p>
              </div>
              <Link href="/success-stories">
                <Button variant="outline">
                  All Stories <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {stories.map((story, idx) => (
              <Reveal key={story.id} delay={idx * 120}>
                <Card className="card-editorial-hover group overflow-hidden md:grid md:grid-cols-5">
                  <div className="overflow-hidden md:col-span-2">
                    <img
                      src={story.photo_url}
                      alt={story.couple_names}
                      className="h-64 w-full object-cover transition-transform duration-700 group-hover:scale-105 md:h-full"
                    />
                  </div>
                  <div className="relative flex flex-col justify-between p-6 md:col-span-3">
                    <ToranaCorner position="top-right" className="absolute top-2 right-2 opacity-40" />
                    <div>
                      <Badge variant="gold">{story.marriage_date}</Badge>
                      <h3 className="mt-3 font-serif text-2xl font-bold text-[#702C3B]">
                        {story.couple_names}
                      </h3>
                      <p className="text-xs font-medium text-[#302A28]/60">{story.location}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#302A28]/80">
                        {lang === "ne" ? story.story_ne : story.story_en}
                      </p>
                    </div>
                    {story.quote_en && (
                      <blockquote className="mt-4 border-l-2 border-[#C5A15A] pl-3 font-serif text-xs italic text-[#702C3B]">
                        &ldquo;{lang === "ne" ? story.quote_ne : story.quote_en}&rdquo;
                      </blockquote>
                    )}
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Membership Promotion */}
        <section className="relative overflow-hidden bg-[#702C3B] py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="text-center">
                <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                  {t("membershipPromoTitle")}
                </h2>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-[#EDE3D3]/85 sm:text-base">
                  {t("membershipPromoSubtitle")}
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {plans.map((plan, idx) => {
                const features: string[] = JSON.parse(plan.features_json || "[]");
                const isPopular = plan.code === "PREMIUM";
                return (
                  <Reveal key={plan.id} delay={idx * 100}>
                    <div
                      className={`flex h-full flex-col rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-1 ${
                        isPopular
                          ? "border-2 border-[#C5A15A] bg-[#FAF6ED] text-[#302A28] shadow-2xl"
                          : "border border-white/20 bg-white/10 text-white backdrop-blur-xs hover:bg-white/15"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                          {plan.code}
                        </span>
                        {isPopular && <Badge variant="maroon">Most Chosen</Badge>}
                      </div>
                      <h3 className="mt-2 font-serif text-2xl font-bold">
                        {lang === "ne" ? plan.name_ne : plan.name_en}
                      </h3>
                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="font-serif text-3xl font-bold">
                          NPR {plan.price_npr.toLocaleString()}
                        </span>
                        <span className="text-xs opacity-75">/ {plan.duration_days} days</span>
                      </div>
                      <p className="mt-2 text-sm opacity-85">
                        {lang === "ne" ? plan.description_ne : plan.description_en}
                      </p>
                      <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                        {features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A15A]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <Link href={`/membership?plan=${plan.code}`} className="mt-6 block">
                        <Button
                          variant={isPopular ? "primary" : "gold"}
                          className="w-full"
                        >
                          {plan.price_npr === 0 ? "Start Free" : `Choose ${plan.code}`}
                        </Button>
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ Preview */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <h2 className="font-serif text-3xl font-bold text-[#702C3B] sm:text-4xl">
                {t("faqTitle")}
              </h2>
            </div>
          </Reveal>
          <div className="mt-8 space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <Card key={faq.id} className={`overflow-hidden transition-colors ${isOpen ? "border-[#C5A15A]/60" : ""}`}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left cursor-pointer"
                  >
                    <span className="font-serif text-base font-semibold text-[#302A28]">
                      {lang === "ne" ? faq.question_ne : faq.question_en}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#702C3B] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="border-t border-[#EDE3D3] bg-[#FAF6ED]/65 px-6 py-4 text-sm leading-relaxed text-[#302A28]/80">
                        {lang === "ne" ? faq.answer_ne : faq.answer_en}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
          <div className="mt-6 text-center">
            <Link href="/faqs">
              <Button variant="outline">{t("viewAllFaqs")}</Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
