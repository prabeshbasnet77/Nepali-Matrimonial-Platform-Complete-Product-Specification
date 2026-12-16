"use client";

import React, { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Badge, Button, Card, EmptyState, Input, Skeleton } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { Check, CheckCheck, Lock, MessageCircle, Send } from "lucide-react";

interface Conversation {
  id: string;
  other_profile_id: string;
  other_name: string;
  other_code: string;
  other_photo: string | null;
  last_message_preview: string | null;
  last_message_at: string | null;
  unread_count: number;
}

interface ChatMessage {
  id: string;
  sender_profile_id: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export default function MessagesPage() {
  const { toast } = useToast();
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [myProfileId, setMyProfileId] = useState<string>("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadInbox = useCallback(async (convId?: string | null) => {
    const url = convId ? `/api/member/messages?conversationId=${convId}` : "/api/member/messages";
    const res = await fetch(url);
    const data = await res.json();
    setConvs(data.conversations ?? []);
    setMyProfileId(data.myProfileId ?? "");
    if (convId) {
      setMessages(data.messages ?? []);
    } else if (data.conversations?.[0] && !selectedId) {
      setSelectedId(data.conversations[0].id);
    }
    setLoading(false);
  }, [selectedId]);

  useEffect(() => {
    loadInbox(selectedId);
  }, [selectedId, loadInbox]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !text.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/member/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedId, body: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could not send", description: data.error });
        return;
      }
      if (data.contactMasked) {
        toast({
          type: "info",
          title: "Privacy Protection Applied",
          description: "Direct phone numbers/emails are masked in chat unless shared via Contact Settings.",
        });
      }
      setText("");
      loadInbox(selectedId);
    } finally {
      setSending(false);
    }
  };

  const activeConv = convs.find((c) => c.id === selectedId);

  return (
    <DashboardShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Messages</h1>
            <p className="text-xs text-[#302A28]/70">
              Private consented conversations unlocked only after mutual interest acceptance.
            </p>
          </div>
          <Badge variant="gold">
            <Lock className="h-3 w-3" /> Contact Privacy Guard Active
          </Badge>
        </div>

        {loading ? (
          <Skeleton className="h-[520px] w-full" />
        ) : convs.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="h-7 w-7" />}
            title="No conversations yet"
            description="Conversations open automatically once you accept a received interest or someone accepts yours."
          />
        ) : (
          <Card className="grid h-[560px] overflow-hidden md:grid-cols-12">
            {/* Conversations List */}
            <div className="border-r border-[#EDE3D3] bg-[#FAF6ED]/50 overflow-y-auto md:col-span-4">
              {convs.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`flex w-full items-center gap-3 border-b border-[#EDE3D3] p-4 text-left transition-colors cursor-pointer ${
                    selectedId === c.id ? "bg-white border-l-4 border-l-[#702C3B]" : "hover:bg-white/70"
                  }`}
                >
                  <img
                    src={c.other_photo || "/images/profiles/female-1.jpg"}
                    alt={c.other_name}
                    className="h-12 w-12 rounded-full object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="truncate font-serif font-bold text-[#302A28]">{c.other_name}</p>
                      {c.unread_count > 0 && (
                        <span className="rounded-full bg-[#9B3038] px-2 py-0.5 text-[10px] font-bold text-white">
                          {c.unread_count}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#302A28]/65">
                      {c.last_message_preview ?? "Start conversation"}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Message Thread */}
            <div className="flex flex-col md:col-span-8 h-full overflow-hidden">
              {activeConv && (
                <>
                  <div className="flex items-center gap-3 border-b border-[#EDE3D3] px-5 py-3.5 bg-white">
                    <img
                      src={activeConv.other_photo || "/images/profiles/female-1.jpg"}
                      alt={activeConv.other_name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-serif font-bold text-[#702C3B]">{activeConv.other_name}</p>
                      <p className="text-[11px] text-[#302A28]/60">{activeConv.other_code}</p>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3 p-5 bg-[#FAF6ED]/35">
                    {messages.map((m) => {
                      const mine = m.sender_profile_id === myProfileId;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-md rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                              mine
                                ? "bg-[#702C3B] text-white"
                                : "border border-[#EDE3D3] bg-white text-[#302A28]"
                            }`}
                          >
                            <p>{m.body}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                                mine ? "text-white/75" : "text-[#302A28]/50"
                              }`}
                            >
                              <span>{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                              {mine && (m.is_read ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={sendMessage} className="flex gap-2 border-t border-[#EDE3D3] bg-white p-3.5">
                    <Input
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Write a respectful message..."
                    />
                    <Button type="submit" variant="primary" loading={sending}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </>
              )}
            </div>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
