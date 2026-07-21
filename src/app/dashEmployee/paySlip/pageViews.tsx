"use client";

import { Printer, X } from "lucide-react";

interface PayslipViewProps {
  payslipData: {
    report: any;
    employee: any;
  };
  onClose?: () => void;
}

export default function PayslipView({ payslipData, onClose }: PayslipViewProps) {
  const { report, employee } = payslipData;

  // Format angka ke Rupiah
  const formatRp = (angka: any) => {
    const validNumber = Number(angka) || 0;
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(validNumber);
  };

  const handlePrint = () => {
    window.print();
  };
  const deductionsList: { name: string; amount: number }[] = Array.isArray(report.deductionsList) 
    ? report.deductionsList 
    : [];

  return (
    <div className="bg-slate-50 min-h-screen p-4 md:p-8 flex flex-col items-center justify-center">
      
      {/* Tombol Aksi (Akan hilang saat dicetak / disave PDF) */}
      <div className="w-full max-w-4xl mb-4 flex justify-between items-center print:hidden">
        {onClose && (
          <button onClick={onClose} className="flex items-center gap-2 text-slate-600 hover:text-slate-900 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-sm font-medium">
            <X size={16} /> Kembali
          </button>
        )}
        <button onClick={handlePrint} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl shadow-sm text-sm font-medium ml-auto">
          <Printer size={16} /> Download PDF / Print
        </button>
      </div>

      {/* --- KERTAS PAYSLIP ALA VERTEX42 --- */}
      <div className="bg-white w-full max-w-4xl p-8 md:p-12 border border-slate-200 shadow-lg rounded-2xl print:shadow-none print:border-none print:p-0 text-slate-800 font-sans">
        
        {/* Header Perusahaan */}
        <div className="flex justify-between items-start border-b-2 border-slate-100 pb-6 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#4F81BD] tracking-wide">PT.PT an</h1>
            <p className="text-xs text-slate-500 mt-1">Konohana</p>
            <p className="text-xs text-slate-500">Phone: +621231231 21 555 0123 | Email: hr@company.com</p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl md:text-4xl font-black text-[#4F81BD] tracking-wider">PAYSLIP</h2>
            <p className="text-xs font-bold text-slate-500 mt-1 uppercase">PERIOD: {report.periodMonth} {report.periodYear}</p>
          </div>
        </div>

        {/* Grid Identitas Karyawan */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <div className="bg-[#4F81BD] text-white text-xs font-bold px-3 py-1.5 uppercase tracking-wider mb-3">
              Employee Information
            </div>
            <div className="space-y-1 text-sm pl-1">
              <p className="font-bold text-base text-slate-900">{employee.full_Name}</p>
              <p className="text-slate-600">{employee.address || "Alamat terdaftar di HR"}</p>
              <p className="text-slate-600">{employee.phoneNumber || "-"}</p>
              <p className="text-slate-600">{employee.email}</p>
            </div>
          </div>

          <div className="text-xs pl-0 md:pl-6">
            <div className="grid grid-cols-2 gap-1 text-center font-bold text-white bg-[#4F81BD] py-1.5">
              <div>PAYROLL #</div>
              <div>PAYMENT METHOD</div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-center bg-slate-100 py-2 border-b border-slate-200 font-semibold mb-3">
              <div>{report.transactionId || `TRX-${report.id.slice(0,6)}`}</div>
              <div>Bank Transfer</div>
            </div>

            <div className="grid grid-cols-2 gap-1 text-center font-bold text-white bg-[#4F81BD] py-1.5">
              <div>DEPARTMENT</div>
              <div>STATUS</div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-center bg-slate-100 py-2 border-b border-slate-200 font-semibold">
              <div>{employee.position || "Staff"}</div>
              <div className="text-emerald-600 font-bold uppercase">DISBURSED</div>
            </div>
          </div>
        </div>

        {/* --- TABEL EARNINGS (Tarik dari Snapshot Database) --- */}
        <div className="mb-6">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#E0EBFF] text-[#33537E] border-b-2 border-[#4F81BD]">
                <th className="py-2 px-3 text-left font-bold uppercase pl-4">Earnings</th>
                <th className="py-2 px-3 text-right font-bold uppercase pr-4">Amount (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 pl-4">Basic Salary (Gaji Pokok)</td>
                <td className="py-2.5 pr-4 text-right font-medium">{formatRp(report.basicSalary)}</td>
              </tr>
              <tr>
                <td className="py-2.5 pl-4">RM Salary (Gaji RM)</td>
                <td className="py-2.5 pr-4 text-right font-medium">{formatRp(report.rmSalary)}</td>
              </tr>
              <tr>
                <td className="py-2.5 pl-4">Allowance (Insentif & Transport)</td>
                <td className="py-2.5 pr-4 text-right font-medium">{formatRp(report.allowance)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-slate-200/80 font-bold text-slate-800 border-t-2 border-slate-300">
                <td className="py-3 pl-4 uppercase">Gross Pay (Total Pendapatan)</td>
                <td className="py-3 pr-4 text-right text-base">{formatRp(report.grossSalary)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* --- TABEL DEDUCTIONS (Tarik dari Snapshot JSONB) --- */}
        <div className="mb-8">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#E0EBFF] text-[#33537E] border-b-2 border-[#4F81BD]">
                <th className="py-2 px-3 text-left font-bold uppercase pl-4">Deductions</th>
                <th className="py-2 px-3 text-right font-bold uppercase pr-4">Amount (IDR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {deductionsList.length > 0 ? (
                deductionsList.map((dec, idx) => (
                  <tr key={idx}>
                    <td className="py-2 pl-4">{dec.name}</td>
                    <td className="py-2 pr-4 text-right font-medium">{formatRp(dec.amount)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-2 pl-4">Total Applied Deductions</td>
                  <td className="py-2 pr-4 text-right font-medium">{formatRp(report.totalDeduction)}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-200/80 font-bold text-slate-800 border-t-2 border-slate-300">
                <td className="py-3 pl-4 uppercase">Total Deductions (Total Potongan)</td>
                <td className="py-3 pr-4 text-right text-base">{formatRp(report.totalDeduction)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* --- NET PAY (TAKE HOME PAY) --- */}
        <div className="flex justify-end mb-12">
          <div className="w-full md:w-1/2 bg-[#DCE6F1] border-2 border-[#4F81BD] rounded-lg p-4 flex justify-between items-center shadow-sm">
            <span className="font-black text-lg text-[#33537E] uppercase pl-2">Net Pay</span>
            <span className="font-black text-xl md:text-2xl text-[#1E395B] pr-2">{formatRp(report.netSalary)}</span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
          <p className="font-medium">Dokumen ini dihasilkan secara otomatis oleh Sistem Portal Karyawan.</p>
        </div>

      </div>
    </div>
  );
}