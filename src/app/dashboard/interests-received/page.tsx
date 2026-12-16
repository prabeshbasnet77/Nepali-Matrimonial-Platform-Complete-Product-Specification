import React from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { InterestsListView } from "@/components/InterestsListView";

export default function InterestsReceivedPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#702C3B]">Interests Received</h1>
          <p className="text-sm text-[#302A28]/70">
            Review proposals sent to you and accept to begin private conversation.
          </p>
        </div>
        <InterestsListView direction="received" />
      </div>
    </DashboardShell>
  );
}
