"use client";

import { useState, useEffect } from "react";
import { Plus, FileText, Loader2 } from "lucide-react";
import LeaveRequestModal from "./leavemodul"; 
import { getMyLeaveRequests } from "@/app/actions/payroll";

export default function EmployeeLeaveRequestPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [myLeaves, setMyLeaves] = useState<any[]>([]); 
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaves = async () => {
    setIsLoading(true);
    const res = await getMyLeaveRequests();
    if (res.success && res.data) {
      setMyLeaves(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto text-slate-800">
      
      {/* HEADER & TOMBOL NEW REQUEST */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Leave Request</h1>
          <p className="text-slate-500">Submit a leave request and track its status.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={20} /> New Request
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500 mb-2">Quota</p>
          <p className="text-3xl font-bold text-slate-800">12</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500 mb-2">Used</p>
          <p className="text-3xl font-bold text-amber-500">{myLeaves.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500 mb-2">Remaining</p>
          <p className="text-3xl font-bold text-emerald-500">{12 - myLeaves.length}</p>
        </div>
      </div>

      {/* TABLE SECTION: MY REQUESTS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <FileText className="text-blue-600" size={24} />
          <h2 className="text-xl font-bold text-slate-800">My Requests</h2>
        </div>
        <div className="p-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-medium">ID</th>
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">From</th>
                  <th className="px-6 py-4 font-medium">To</th>
                  <th className="px-6 py-4 font-medium">Reason</th>
                  <th className="px-6 py-4 font-medium">Files</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                
                {/* Tampilan Loading */}
                {isLoading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      <Loader2 size={24} className="animate-spin mx-auto text-blue-500" />
                    </td>
                  </tr>
                )}

                {/* Tampilan Jika Data Ada */}
                {!isLoading && myLeaves.length > 0 && myLeaves.map((leave, index) => (
                  <tr key={leave.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-700">REQ-{index + 1}</td>
                    <td className="px-6 py-4 capitalize">{leave.type}</td>
                    <td className="px-6 py-4">{new Date(leave.startDate).toLocaleDateString('id-ID')}</td>
                    <td className="px-6 py-4">{new Date(leave.endDate).toLocaleDateString('id-ID')}</td>
                    <td className="px-6 py-4 max-w-xs truncate">{leave.reason}</td>
                    <td className="px-6 py-4">
                      {leave.attachmentUrl ? (
                         <a href={leave.attachmentUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">View</a>
                      ) : "-"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        leave.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                        leave.status === 'rejected' ? 'bg-rose-100 text-rose-600' :
                        'bg-amber-100 text-amber-600'
                      }`}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {/* Tampilan Jika Kosong */}
                {!isLoading && myLeaves.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      No leave requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Panggil Modal & Segarkan Data Setelah Submit */}
      {isModalOpen && (
        <LeaveRequestModal 
          onClose={() => {
            setIsModalOpen(false);
            fetchLeaves(); 
          }} 
        />
      )}

    </div>
  );
}