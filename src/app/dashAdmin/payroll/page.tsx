"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, ChevronRight, Calculator } from "lucide-react";
import { getPayrollData, processDisbursement } from "@/app/actions/payroll";
import { syncEmployees } from "@/app/actions/payroll";

export default function RunPayrollPage() {
  const [step, setStep] = useState<number>(1);
  const [payrollData, setPayrollData] = useState<any[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isDisbursing, setIsDisbursing] = useState(false);
  const formatRp = (angka: number) => new Intl.NumberFormat("id-ID").format(angka);
  
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState("2026");

  useEffect(() => {
    const savedDraft = localStorage.getItem(`payrollDraft_${month}_${year}`);
    
    if (savedDraft) {
      const parsedData = JSON.parse(savedDraft);
      setPayrollData(parsedData);
      
      if (parsedData.length > 0) {
        setSelectedEmp(parsedData[0]);
        setStep(2); 
      }
    } else {
      setPayrollData([]);
      setStep(1);
    }
  }, [month, year]);

  const handleCalculate = async () => {
    setLoading(true);

    const res = await getPayrollData(month, year);
    if (res.success && res.data) {
      setPayrollData(res.data);
      setSelectedEmp(res.data[0]);
      setStep(2);
      localStorage.setItem(`payrollDraft_${month}_${year}`, JSON.stringify(res.data));
    }
    setLoading(false);
  };

  const handleDisburse = async () => {
    setIsDisbursing(true);
    const res = await processDisbursement(month, year);
    
    if (res.success) {
      setStep(3);
      
      localStorage.removeItem(`payrollDraft_${month}_${year}`);
    } else {
      alert("Gagal memproses pembayaran!");
    }
    setIsDisbursing(false);
  };

  const totalGross = payrollData.reduce((acc, curr) => acc + curr.gross, 0);
  const totalDeduction = payrollData.reduce((acc, curr) => acc + curr.totalDeduction, 0);
  const totalNet = payrollData.reduce((acc, curr) => acc + curr.net, 0);

  return (
    <div className="p-8 max-w-7xl text-slate-800">
      {/* Header & Stepper */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Run Payroll</h1>
        <p className="text-slate-500 mb-6">Calculate and process employee salaries step by step</p>
        
        
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className={`px-4 py-1.5 rounded-full ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
            1 Select Period
          </span>
          <ChevronRight size={16} className="text-slate-400" />
          <span className={`px-4 py-1.5 rounded-full ${step >= 2 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
            2 Review Calculation
          </span>
          <ChevronRight size={16} className="text-slate-400" />
          <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-500">
            3 Disburse
          </span>
        </div>
      </div>

      {/* Section: Select Period */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8 w-full">
        <h2 className="text-lg font-bold mb-1">Payroll Period</h2>
        <p className="text-sm text-slate-500 mb-6">Choose the month and year, then click calculate</p>
        
        <div className="flex items-end gap-4 mb-6">
          <div>
            <label className="block text-sm mb-2">Month</label>
            <select 
              value={month} 
              onChange={(e) => setMonth(e.target.value)}
              className="border border-slate-200 rounded-lg px-4 py-2 w-48 outline-none focus:border-blue-500"
            >
              <option value="January">January</option>  
              <option value="February">February</option>
              <option value="March">March</option>
              <option value="April">April</option>
              <option value="May">May</option>
              <option value="June">June</option>
              <option value="July">July</option>
              <option value="August">August</option>
              <option value="September">September</option>
              <option value="October">October</option>
              <option value="November">November</option>
              <option value="December">December</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-2">Year</label>
            <select
            value={year} 
              onChange={(e) => setYear(e.target.value)} className="border border-slate-200 rounded-lg px-4 py-2 w-32 h-10  outline-none focus:border-blue-500">   
              <option>2025</option>
              <option>2026</option>
            </select>
          </div>
        <button 
          onClick={handleCalculate}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 w-47 h-10 ml-auto text-white px-5 py-2.5 rounded-lg font-medium transition-colors"
        >
          <Calculator size={18} /> 
          Calculate Payroll
        </button>
      </div>
        </div>


      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-2">Total Gross</p>
              <p className="text-2xl font-bold text-blue-600">Rp {formatRp(totalGross)}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-2">Total Deductions</p>
              <p className="text-2xl font-bold text-rose-600">Rp {formatRp(totalDeduction)}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-sm text-slate-500 mb-2">Total Net Pay</p>
              <p className="text-2xl font-bold text-emerald-600">Rp {formatRp(totalNet)}</p>
            </div>
          </div>

          {/* Calculation Breakdown */}
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm ">
            <h2 className="text-lg font-bold mb-1">Calculation Breakdown — {selectedEmp?.name}</h2>
            <p className="text-sm text-slate-500 mb-6">Click any employee row below to see their detailed breakdown here</p>
            <div className="grid grid-cols-12 gap-8">
              
              {/* Earnings */}
              <div className="col-span-3">
                <h3 className="text-sm font-bold text-slate-400 mb-4 tracking-wider">PENDAPATAN</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4"><span className="text-slate-600">Gaji PNBP</span><span className="font-medium whitespace-nowrap">Rp {formatRp(selectedEmp?.base || 0)}</span></div>
                  
                  <div className="flex justify-between gap-4"><span className="text-slate-600">Gaji RM</span><span className="font-medium whitespace-nowrap">Rp {formatRp(selectedEmp?.salaryRM || 0)}</span></div>
                  
                  <div className="flex justify-between gap-4"><span className="text-slate-600">Insentif</span><span className="font-medium whitespace-nowrap">Rp {formatRp(selectedEmp?.allowance || 0)}</span></div>
                  
                  {/* Total Earnings */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between gap-4 font-bold">
                    <span>Total Pendapatan Bersih</span><span className="whitespace-nowrap">Rp {formatRp((selectedEmp?.base || 0) + (selectedEmp?.allowance || 0) + (selectedEmp?.salaryRM || 0))}</span>
                  </div>
                </div>
              </div>
              
              {/* Deductions */}
              <div className="col-span-5">
                <h3 className="text-sm font-bold text-slate-400 mb-4 tracking-wider">PENGELUARAN</h3>
                <div className="space-y-3 text-sm">
                  {selectedEmp?.deductionDetails?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between">
                      <p className="text-slate-600">{item.name}</p>
                      <p className="text-rose-500 font-medium whitespace-nowrap">-Rp {formatRp(item.amount)}</p>
                    </div>
                  )) || null}
                  
                  <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between gap-4 font-bold">
                    <span>Total Deductions</span><span className="text-rose-600 whitespace-nowrap">-Rp {formatRp(selectedEmp?.totalDeduction || 0)}</span>
                  </div>
                </div>
              </div>
              <div className="col-span-4">
                <h3 className="text-sm font-bold text-slate-500 mb-4 tracking-wider uppercase">
                  TAKE-HOME PAY
                </h3>
                
                {/* Kotak Hijau Muda */}
                <div className="bg-emerald-50 rounded-2xl p-6 text-center border border-emerald-100">
                  
                  <p className="text-slate-500 text-base mb-1">Net Salary</p>
                  <div className="text-3xl font-bold text-emerald-500 mb-3 tracking-tight">
                    Rp {formatRp(selectedEmp?.net || 0)}
                  </div>
                  <p className="text-slate-500 text-base">
                    Rp {formatRp(selectedEmp?.gross || 0)} &minus; Rp {formatRp(selectedEmp?.totalDeduction || 0)} &minus; Rp {formatRp(selectedEmp?.salaryRM || 0)}
                  </p>
                  
                </div>
              </div>
              </div>
              </div>

          {/* Draft Payroll Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CheckCircle2 className="text-slate-400" size={20} /> Draft Payroll — {month} {year}
              </h2>
                <button 
                onClick={handleDisburse}
                disabled={isDisbursing}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <CheckCircle2 size={16} /> 
                {isDisbursing ? "Processing..." : "Disburse All"}
              </button>
            </div>
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="p-4 text-left font-medium">Employee</th>
                  <th className="p-4 font-medium">Salary</th>
                  <th className="p-4 font-medium text-slate-800">Gross</th>
                  <th className="p-4 font-medium">Total Deductions</th>
                  <th className="p-4 font-medium text-emerald-700">Net Pay</th>
                  <th className="p-4 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {payrollData.map((emp) => (
                  <tr 
                    key={emp.id} 
                    onClick={() => setSelectedEmp(emp)}
                    className={`border-b border-slate-50 cursor-pointer transition-colors ${selectedEmp?.id === emp.id ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}
                  >
                    <td className="p-4 text-left font-medium text-slate-800">{emp.name}</td>
                    <td className="p-4">Rp<br/>{formatRp(emp.base)}</td>
                    <td className="p-4 font-bold text-slate-800">Rp<br/>{formatRp(emp.gross)}</td>
                    <td className="p-4 text-rose-600">-Rp<br/>{formatRp(emp.totalDeduction)}</td>
                    <td className="p-4 font-bold text-emerald-600">Rp<br/>{formatRp(emp.net)}</td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium uppercase tracking-wider">{emp.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}
      {step === 3 && (
        <div className="bg-white p-12 rounded-2xl border border-slate-100 shadow-sm text-center animate-in zoom-in duration-500 mt-8">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Disbursement Successful!</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto text-lg">
            Gaji untuk periode <b>{month} {year}</b> telah berhasil diproses dan dikirimkan ke rekening <b>{payrollData.length} karyawan</b>.
          </p>
          <button 
            onClick={() => {
              setStep(1);
              setPayrollData([]);
              setSelectedEmp(null);
            }}
            className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-xl font-bold transition-colors"
          >
            Back to Select Period
          </button>
        </div>
      )}
    </div>
  );
}