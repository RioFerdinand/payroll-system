import { db } from "@/db";
import { employees, attendances, leaveRequests } from "@/db/schema";
import { eq, sql, and, gte, lte } from "drizzle-orm";
import { ClockInButton, ClockOutButton } from "@/components/attendance/attendance_button";
import { LeaveActionButtons } from "@/app/dashAdmin/attendance/leaveButton";
import Link from "next/link";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const searchParamsData = await searchParams;
  const currentTab = searchParamsData.tab || "daily";
  const today = new Date().toISOString().split('T')[0];

  const displayDate = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  
  // Menghitung tanggal awal dan akhir bulan ini untuk filter Recap
  const date = new Date();
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
  const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split('T')[0];

  // 1. DATA UNTUK TAB DAILY
  const attendanceData = currentTab === "daily" ? await db.select({
    id: employees.id,
    name: employees.full_Name,
    clock_in: attendances.clock_in,
    clock_out: attendances.clock_out,
    status: attendances.status,
  })
  .from(employees)
  .leftJoin(attendances, 
    sql`${employees.id} = ${attendances.employee_id} AND ${attendances.date} = ${today}`
  ) : [];

  const recapData = currentTab === "recap" ? await db.select({
    id: employees.id,
    name: employees.full_Name,
    daysPresent: sql<number>`COUNT(CASE WHEN ${attendances.status} = 'present' THEN 1 END)::int`,
    daysAbsent: sql<number>`COUNT(CASE WHEN ${attendances.status} = 'absent' OR ${attendances.status} = 'sick' THEN 1 END)::int`, 
    overtime: sql<number>`COALESCE(SUM(${attendances.overtime_work}), 0)::int`
  })
  .from(employees)
  .leftJoin(attendances, 
    and(
      eq(employees.id, attendances.employee_id),
      gte(attendances.date, firstDayOfMonth),
      lte(attendances.date, lastDayOfMonth)
    )
  )
  .groupBy(employees.id, employees.full_Name) : [];

  const leaveData = currentTab === "leave" ? await db.select({
    id: leaveRequests.id,
    name: employees.full_Name,
    type: leaveRequests.type,
    startDate: leaveRequests.startDate,
    endDate: leaveRequests.endDate,
    reason: leaveRequests.reason,
    status: leaveRequests.status,
    attachmentUrl: leaveRequests.attachmentUrl
  })
  .from(leaveRequests)
  .leftJoin(employees, eq(leaveRequests.employee_id, employees.id))
  .orderBy(leaveRequests.createdAt) : [];
  

  return (
    <div className="p-6">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-1 text-slate-600">Attendance</h1>
      <p className="text-gray-500 mb-6 text-sm">Track employee attendance, overtime, and leave requests</p>

      {/* Navigasi Tabs */} 
      <div className="flex gap-2 mb-6 bg-gray-50 p-1 rounded-xl w-max border border-gray-100">
        <Link href="?tab=daily" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentTab === 'daily' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
          Daily Clock In/Out
        </Link>
        <Link href="?tab=recap" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentTab === 'recap' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
          Monthly Recap
        </Link>
        <Link href="?tab=leave" className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentTab === 'leave' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
          Leave Requests
        </Link>
      </div>

      {/* Konten Tab: Daily Clock In/Out */}
      {currentTab === "daily" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-white">
            <h2 className="font-semibold text-gray-800"> Today Attendance — {displayDate}</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b ">
              <tr>
                <th className="p-4 font-medium text-gray-500">Employee</th>
                <th className="p-4 font-medium text-gray-500">Clock In</th>
                <th className="p-4 font-medium text-gray-500">Clock Out</th>
                <th className="p-4 font-medium text-gray-500">Status</th>
                <th className="p-4 font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {attendanceData.map((row, index) => (
                <tr key={`${row.id}-${index}`} className="border-b border-gray-50 hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-gray-800">{row.name}</td>
                  <td className="p-4 text-gray-600">
                    {row.clock_in ? new Date(row.clock_in).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "-"}
                  </td>
                  <td className="p-4 text-gray-600">
                    {row.clock_out ? new Date(row.clock_out).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "-"}
                  </td>
                  <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      row.status?.toLowerCase() === 'present' 
                        ? 'bg-blue-100 text-blue-700'       
                        : row.status?.toLowerCase() === 'finished' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-rose-100 text-rose-700'       
                    }`}>
                      {row.status || "not set"}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    {!row.clock_in && <ClockInButton employeeId={row.id} />}
                    {row.clock_in && !row.clock_out && <ClockOutButton employeeId={row.id} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Konten Tab: Monthly Recap */}
      {currentTab === "recap" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-white">
            <h2 className="font-semibold text-gray-800">Monthly Report & Recap</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-gray-500">
              <tr>
                <th className="p-4 font-medium">Employee</th>
                <th className="p-4 font-medium">Days Present</th>
                <th className="p-4 font-medium">Days Absent</th>
                <th className="p-4 font-medium">Overtime (hrs)</th>
              </tr>
            </thead>
            <tbody>
              {recapData.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-gray-800">{row.name}</td>
                  <td className="p-4 text-gray-600">{row.daysPresent}</td>
                  <td className="p-4 text-gray-600">{row.daysAbsent}</td>
                  <td className="p-4 text-gray-600">{row.overtime}h</td>
                </tr>
              ))}
              {recapData.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-gray-500">
                    Belum ada data kehadiran bulan ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Konten Tab: Leave Requests */}
      {currentTab === "leave" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center">
            <h2 className="font-semibold text-gray-800">Leave Requests</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-gray-500">
              <tr>
                <th className="p-4 font-medium">Employee</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Period</th>
                <th className="p-4 font-medium">Reason</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaveData.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-gray-800">{row.name}</td>
                  <td className="p-4 text-gray-600">{row.type}</td>
                  <td className="p-4 text-gray-600">
                    {new Date(row.startDate).toLocaleDateString("en-GB")} — {new Date(row.endDate).toLocaleDateString("en-GB")}
                  </td>
                  <td className="p-4 text-gray-600 max-w-xs">
                    <p className="truncate">{row.reason}</p>
                    {row.attachmentUrl && (
                      <a 
                        href={row.attachmentUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline mt-1 flex items-center gap-1"
                      >
                        📎 View Attachment
                      </a>
                    )}
                  </td>
                  <td className="p-4">
                     <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        row.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                        row.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 
                        'bg-amber-100 text-amber-700'
                     }`}>
                      {row.status}
                     </span>
                  </td>
                  {/* Tambah kolom ini untuk menampilkan tombol */}
                  <td className="p-4">
                    {row.status === 'pending' ? (
                      <LeaveActionButtons leaveId={row.id} />
                    ) : (
                      <span className="text-xs text-gray-400 italic">No action needed</span>
                    )}
                  </td>
                </tr>
              ))}
              {leaveData.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    Tidak ada pengajuan cuti saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}