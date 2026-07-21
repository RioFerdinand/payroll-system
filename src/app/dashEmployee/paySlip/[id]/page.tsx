"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getPayslipDetail } from "@/app/actions/payslip";
import PayslipView from "@/app/dashEmployee/paySlip/pageViews";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EmployeePayslipDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadPayslipData() {
      setLoading(true);
      
      // Memanggil server action dengan mengirimkan ID Transaksi dari URL
      const res = await getPayslipDetail(resolvedParams.id);
      
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.error || "Gagal memuat slip gaji.");
      }
      setLoading(false);
    }

    if (resolvedParams.id) {
      loadPayslipData();
    }
  }, [resolvedParams.id]);

  // Tampilan Loading Spinner
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="text-sm text-slate-500 font-medium">Memproses Dokumen Slip Gaji...</p>
      </div>
    );
  }

  // Tampilan jika Error / Data tidak ditemukan (Misal status belum "paid")
  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 max-w-md shadow-sm">
          <p className="text-rose-600 font-bold mb-2">❌ Dokumen Tidak Tersedia</p>
          <p className="text-sm text-slate-600 mb-6">{error}</p>
          <button 
            onClick={() => router.back()} 
            className="bg-slate-950 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  // Jika sukses, render komponen utama dari pageViews dengan data database asli
  return <PayslipView payslipData={data} onClose={() => router.back()} />;
}