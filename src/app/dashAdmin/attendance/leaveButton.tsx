"use client";

import { useState } from "react";
import { updateLeaveStatus } from "@/app/actions/leave";
import { Check, X } from "lucide-react";

export function LeaveActionButtons({ leaveId }: { leaveId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async (status: "approved" | "rejected") => {
    setIsLoading(true);
    try {
      await updateLeaveStatus(leaveId, status);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      <button
        onClick={() => handleAction("approved")}
        disabled={isLoading}
        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-emerald-200 rounded-lg text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 transition-colors"
      >
        <Check size={14} />
        <span>Approve</span>
      </button>
      <button
        onClick={() => handleAction("rejected")}
        disabled={isLoading}
        className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium border border-rose-200 rounded-lg text-rose-700 hover:bg-rose-50 disabled:opacity-50 transition-colors"
      >
        <X size={14} />
        <span>Reject</span>
      </button>
    </div>
  );
}