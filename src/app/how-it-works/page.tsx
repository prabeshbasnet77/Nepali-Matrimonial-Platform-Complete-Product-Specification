import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DhakaDivider } from "@/components/CulturalMotifs";
import { Button, Card } from "@/components/ui";
import { UserPlus, ShieldCheck, Search, HeartHandshake, MessageCircleHeart } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      icon: UserPlus,
      step: "Step 1",
      title: "Register for Yourself or a Family Member",
      desc: "Complete our guided 6-step matrimonial registration. Save drafts anytime and resume later. Verify your mobile via OTP and email for account security.",
    },
    {
      icon: ShieldCheck,
      step: "Step 2",
      title: "Optional Government ID Verification",
      desc: "Upload your Nepali Citizenship, Passport, or National ID into private encrypted storage. Our verification team awards the Verified badge once reviewed.",
    },
    {
      icon: Search,
      step: "Step 3",
      title: "Discover Compatible Profiles",
      desc: "Filter by province, district, age, height, education, profession, community, and lifestyle—or explore smart recommendations matched to your partner preferences.",
    },
    {
      icon: HeartHandshake,
      step: "Step 4",
      title: "Send & Manage Respectful Interests",
      desc: "Shortlist favorites and send interest requests with an introductory note. Accept, decline, or withdraw interests effortlessly from your dashboard.",
    },
    {
      icon: MessageCircleHeart,
      step: "Step 5",
      title: "Consent-Based Private Messaging",
      desc: "Once both sides accept an interest, begin private conversations inside Sajilo Milan without exposing personal phone numbers until you choose to share.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-[#702C3B]">How Sajilo Milan Works</h1>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#302A28]/75">
              Thoughtfully structured around Nepali family values—combining verified identity with complete privacy control.
            </p>
            <DhakaDivider className="mx-auto mt-6 max-w-xs" />
          </div>

          <div className="mt-12 space-y-6">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} className="card-editorial-hover flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#702C3B] text-[#C5A15A]">
                    <Icon className="h-7 w-7" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15A]">
                      {item.step}
                    </span>
                    <h2 className="mt-1 font-serif text-2xl font-bold text-[#302A28]">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#302A28]/80">{item.desc}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link href="/register">
              <Button variant="primary" size="lg">Start Your Profile Today</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
