"use client";

import { useState, useEffect } from "react";
import { Clock, LogIn, LogOut, CheckCircle2 } from "lucide-react";
import { submitClockIn, submitClockOut, checkTodayAttendance } from "@/app/actions/payroll";

export default function AbsencePage() {
  const [activeTab, setActiveTab] = useState("summary");
  const [hasClockedIn, setHasClockedIn] = useState(false);
  const [hasClockedOut, setHasClockedOut] = useState(false);
  const [clockInTime, setClockInTime] = useState("--:--");
  const [clockOutTime, setClockOutTime] = useState("--:--");
  const [status, setStatus] = useState("waiting"); // waiting, present, finished
  const [currentDate, setCurrentDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const today = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentDate(today.toISOString().split('T')[0]);
 const fetchMyAttendance = async () => {
      const res = await checkTodayAttendance();
      if (res.success && res.data) {
        if (res.data.clock_in) {
          const dateIn = new Date(res.data.clock_in);
          setClockInTime(dateIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
          setHasClockedIn(true);
          setStatus("present");
        }
        if (res.data.clock_out) {
          const dateOut = new Date(res.data.clock_out);
          setClockOutTime(dateOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
          setHasClockedOut(true);
          setStatus("finished");
        }
      }
    };
    fetchMyAttendance();
  }, []);

const handleClockIn = async () => {
    setIsLoading(true);
    const res = await submitClockIn();

    if (res.success) {
        setClockInTime(res.clockInTime || "--:--");
        setHasClockedIn(true);
        setStatus("present");
    } else {
        alert(res.error || "Failed to clock in. Please try again.");
    }
    setIsLoading(false);
  }; 

const handleClockOut = async () => {
    setIsLoading(true);
    const res = await submitClockOut();

    if (res.success && res.clockOutTime) {
        setClockOutTime(res.clockOutTime);
        setHasClockedOut(true);
        setStatus("finished");
    } else {
        alert("Failed to clock out. Please try again.");
    }
    setIsLoading(false);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto text-slate-800">
      
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Absence</h1>
        <p className="text-slate-500">Manage your daily attendance and review your history.</p>
      </div>

      {/* KARTU "TODAY" */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-8">
        <div className="flex items-center gap-2 mb-4 text-blue-600 font-bold text-lg">
          <Clock size={20} />
          <h2>Today</h2>
        </div>
        <p className="text-slate-500 text-sm mb-6">{currentDate}</p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Info Waktu & Status */}
          <div className="flex gap-8">
            <div>
              <p className="text-xs text-slate-500 mb-1">Clock In</p>
              <p className="font-bold text-lg">{clockInTime}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Clock Out</p>
              <p className="font-bold text-lg">{clockOutTime}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Status</p>
              {status === "waiting" && <span className="inline-block px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-full">waiting</span>}
              {status === "present" && <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-600 text-xs font-bold rounded-full border border-emerald-200">present</span>}
              {status === "finished" && <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 text-xs font-bold rounded-full border border-blue-200">finished</span>}
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex gap-3">
            <button 
              onClick={handleClockIn}
              disabled={hasClockedIn}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${
                hasClockedIn 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                  : "bg-indigo-500 hover:bg-indigo-600 text-white shadow-md hover:shadow-lg"
              }`}
            >
              <LogIn size={18} /> Clock In
            </button>
            <button 
              onClick={handleClockOut}
              disabled={!hasClockedIn || hasClockedOut}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all border ${
                !hasClockedIn || hasClockedOut
                  ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-sm"
              }`}
            >
              <LogOut size={18} /> Clock Out
            </button>
          </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex bg-slate-100/50 p-1 rounded-xl w-fit mb-6 border border-slate-200">
        <button 
          onClick={() => setActiveTab("summary")}
          className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${
            activeTab === "summary" ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Monthly Summary
        </button>
        <button 
          onClick={() => setActiveTab("history")}
          className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${
            activeTab === "history" ? "bg-white shadow-sm text-slate-800" : "text-slate-500 hover:text-slate-700"
          }`}
        >
          History
        </button>
      </div>

      {/* KONTEN TAB: MONTHLY SUMMARY */}
      {activeTab === "summary" && (
        <div className="animate-in fade-in duration-300">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 mb-2">Present</p>
              <p className="text-2xl font-bold text-emerald-600">{hasClockedIn ? "1" : "0"}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 mb-2">Sick</p>
              <p className="text-2xl font-bold text-rose-600">0</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 mb-2">Permission</p>
              <p className="text-2xl font-bold text-amber-500">0</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 mb-2">Leave</p>
              <p className="text-2xl font-bold text-blue-600">0</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500 mb-2">Overtime (hrs)</p>
              <p className="text-2xl font-bold text-slate-800">0</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <CheckCircle2 size={18} className="text-emerald-500" />
            <p>You have {hasClockedIn ? "1" : "0"} attendance records this period.</p>
          </div>
        </div>
      )}

      {/* KONTEN TAB: HISTORY */}
      {activeTab === "history" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Clock In</th>
                  <th className="px-6 py-4 font-medium">Clock Out</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Overtime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hasClockedIn ? (
                  <tr className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{currentDate}</td>
                    <td className="px-6 py-4">{clockInTime}</td>
                    <td className="px-6 py-4">{clockOutTime}</td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-600 text-xs font-bold rounded-full border border-emerald-200">
                        present
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">0h</td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                      No history found for today yet. Clock in to start recording!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};  