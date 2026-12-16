import React from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { InterestsListView } from "@/components/InterestsListView";

export default function InterestsSentPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Interests Sent</h1>
          <p className="text-sm text-[#302A28]/70">
            Track status or withdraw pending proposals you have sent.
          </p>
        </div>
        <InterestsListView direction="sent" />
      </div>
    </DashboardShell>
  );
}
