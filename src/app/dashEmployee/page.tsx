import { cookies } from "next/headers";
import { getEmployeesDashboardStats } from "@/app/actions/payroll";
import { CalendarClock, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";
export default async function EmployeeDashboardPage() {
  const res = await getEmployeesDashboardStats();
  
  if (!res.success || !res.data) {
    return <div className="p-8 text-rose-500">Akses ditolak atau sesi telah habis. Silakan login kembali.</div>;
  }

  const { firstName, fullName, stats } = res.data;

  
  return (
    <div className="p-8 max-w-5xl text-slate-800">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold mb-2">Hi, {fullName} 👋</h1>
        <p className="text-slate-500 text-xl">What would you like to do today?</p>
      </div>

      {/* Grid Menu Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* CARD 1: ABSENCE */}
        <Link href="dashEmployee/absenceEmployee" className="group block bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all p-6 relative">
          <div className="absolute top-6 right-6 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all">
            <ArrowRight size={20} />
          </div>
          
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6">
            <CalendarClock size={24} />
          </div>
          
          <h2 className="text-xl font-bold mb-2">Absence</h2>
          <p className="text-slate-500 text-sm mb-8">
            Clock in/out, view your attendance history & monthly summary.
          </p>
          
          <div className="flex gap-8 border-t border-slate-50 pt-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">Present days</p>
              <p className="font-bold text-slate-800">{stats.presentDays}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Records</p>
              <p className="font-bold text-slate-800">{stats.records}</p>
            </div>
          </div>
        </Link>

        {/* CARD 2: LEAVE REQUEST */}
        <Link href="dashEmployee/leaveRequest" className="group block bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:emerald-100 transition-all p-6 relative">
          <div className="absolute top-6 right-6 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all">
            <ArrowRight size={20} />
          </div>
          
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
            <FileText size={24} />
          </div>
          
          <h2 className="text-xl font-bold mb-2">Leave Request</h2>
          <p className="text-slate-500 text-sm mb-8">
            Submit a new leave request and track its status.
          </p>
          
          <div className="flex gap-8 border-t border-slate-50 pt-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">My requests</p>
              <p className="font-bold text-slate-800">{stats.leaveRequests}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Pending</p>
              <p className="font-bold text-slate-800">{stats.pendingLeaves}</p>
            </div>
          </div>
        </Link>

        {/* Card Payslip Baru */}
        <Link href="/dashEmployee/paySlip" className="block w-full">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition-shadow cursor-pointer h-full">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                <Receipt size={24} />
              </div>
              <span className="text-slate-400">→</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Payslip</h3>
            <p className="text-sm text-slate-500 mb-6">
              View and download your monthly salary slips.
            </p>
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-slate-500 text-xs mb-1">Latest</p>
                <p className="font-semibold text-slate-800">July 2026</p>
              </div>
            </div>
          </div>
        </Link>

      </div>
    </div>
  );
}