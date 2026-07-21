"use client";

import { useState } from "react";
import { clockIn, clockOut } from "@/app/actions/attendance";
import { Clock } from "lucide-react";

export function ClockInButton({ employeeId }: { employeeId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClockIn = async () => {
    setIsLoading(true);
    try {
      await clockIn(employeeId);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleClockIn}
      disabled={isLoading}
      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50 transition-colors"
    >
      <Clock size={14} />
      <span>{isLoading ? "..." : "In"}</span>
    </button>
  );
}

export function ClockOutButton({ employeeId }: { employeeId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleClockOut = async () => {
    setIsLoading(true);
    try {
      await clockOut(employeeId);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleClockOut}
      disabled={isLoading}
      className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50 transition-colors"
    >
      <Clock size={14} />
      <span>{isLoading ? "..." : "Out"}</span>
    </button>
  );
}