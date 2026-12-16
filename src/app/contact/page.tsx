"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DhakaDivider } from "@/components/CulturalMotifs";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Mail, MapPin, Phone, Send } from "lucide-react";

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could not send message", description: data.error });
        return;
      }
      setSent(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      toast({ type: "success", title: "Inquiry Received", description: data.message });
    } catch {
      toast({ type: "error", title: "Network error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="font-serif text-4xl font-bold text-[#702C3B]">Contact Us</h1>
            <p className="mt-2 text-sm text-[#302A28]/75">
              Our member care team in Kathmandu &amp; Lalitpur is happy to assist individuals and families.
            </p>
            <DhakaDivider className="mx-auto mt-6 max-w-xs" />
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <Card className="p-6">
                <MapPin className="h-6 w-6 text-[#702C3B]" />
                <h2 className="mt-3 font-serif text-lg font-bold text-[#302A28]">Kathmandu &amp; Lalitpur Office</h2>
                <p className="mt-1 text-sm text-[#302A28]/75">
                  Jhamsikhel, Lalitpur-3 &amp; Durbar Marg, Kathmandu, Nepal
                </p>
              </Card>
              <Card className="p-6">
                <Phone className="h-6 w-6 text-[#702C3B]" />
                <h2 className="mt-3 font-serif text-lg font-bold text-[#302A28]">Helpline</h2>
                <p className="mt-1 text-sm text-[#302A28]/75">+977-1-5520900 (Sun–Fri, 10 AM – 6 PM NST)</p>
              </Card>
              <Card className="p-6">
                <Mail className="h-6 w-6 text-[#702C3B]" />
                <h2 className="mt-3 font-serif text-lg font-bold text-[#302A28]">Email Support</h2>
                <p className="mt-1 text-sm text-[#302A28]/75">namaste@sajilomilan.com.np</p>
              </Card>
            </div>

            <Card className="p-7 sm:p-8 lg:col-span-3">
              <h2 className="font-serif text-2xl font-bold text-[#702C3B]">Send a Message</h2>
              {sent && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  Your message has been saved. Our support team will reply to your email shortly.
                </div>
              )}
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Prakash Sharma"
                  />
                  <Input
                    label="Email Address"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Phone (Optional)"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="98XXXXXXXX"
                  />
                  <Input
                    label="Subject"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Verification / Membership / Support"
                  />
                </div>
                <Textarea
                  label="Message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can we assist you or your family?"
                />
                <Button type="submit" variant="primary" loading={submitting}>
                  <Send className="h-4 w-4" />
                  Submit Inquiry
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
