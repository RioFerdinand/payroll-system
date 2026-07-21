"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Receipt, Calendar, ArrowRight, Loader2 } from "lucide-react";
import { getMyPayslipsHistory } from "@/app/actions/payslip"; 

export default function PayslipHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      // Memanggil server action untuk mengambil daftar gaji karyawan yang login
      const res = await getMyPayslipsHistory();
      if (res.success && res.data) {
        setHistory(res.data);
      }
      setLoading(false);
    }
    loadHistory();
  }, []);

  const formatRp = (angka: any) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(Number(angka) || 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen p-12 flex justify-center items-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Payslip History</h1>
          <p className="text-slate-500 mt-2">View and download your monthly salary documents.</p>
        </div>

        {history.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            Belum ada dokumen slip gaji yang dirilis untuk Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((slip) => (
              // Link ini akan mengarah ke folder [id] yang berisi kode PDF-mu tadi!
              <Link href={`/dashEmployee/paySlip/${slip.id}`} key={slip.id} className="block group">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer h-full flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <Receipt size={24} />
                    </div>
                    <span className="text-emerald-600 bg-emerald-50 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      Paid
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-black text-slate-800 mb-1">
                    {slip.periodMonth} {slip.periodYear}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                    <Calendar size={14} /> ID: {slip.transactionId || slip.id.substring(0,8)}
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-auto flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-0.5">Take Home Pay</p>
                      <p className="font-bold text-slate-900">{formatRp(slip.netSalary)}</p>
                    </div>
                    <ArrowRight size={18} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}