"use client";

import { useState, useEffect } from "react";
import { Download, Search, FileText, X, BarChart as BarChartIcon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { getReportsData } from "@/app/actions/payroll";

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("All"); 
  const [selectedTrx, setSelectedTrx] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const formatRp = (angka: number) => new Intl.NumberFormat("id-ID").format(angka);

  useEffect(() => {
    async function fetchData() {
      const res = await getReportsData();
      if (res.success && res.data) {
        setReports(res.data);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const totalTransactions = reports.length;
  
  const paidReports = reports.filter(r => r.status === "paid");
  const pendingReports = reports.filter(r => r.status === "pending");
  const draftReports = reports.filter(r => r.status === "draft");

  const paidCount = paidReports.length;
  const pendingCount = pendingReports.length;
  const draftCount = draftReports.length;

  const totalPaid = paidReports.reduce((acc, curr) => acc + Number(curr.netSalary), 0);
  const avgPaid = paidCount > 0 ? totalPaid / paidCount : 0;
  const totalPendingAmount = pendingReports.reduce((acc, curr) => acc + Number(curr.netSalary), 0);

  // 👇 2. Logika filter diperbarui untuk mendukung Search + Dropdown Divisi
  const filteredReports = reports.filter(r => {
    const matchName = r.employeeName?.toLowerCase().includes(search.toLowerCase());
    const matchDept = selectedDept === "All" || r.position === selectedDept || r.department === selectedDept;
    
    return matchName && (r.position || r.department ? matchDept : true);
  });

  const chartDataMap = reports.reduce((acc, curr) => {
    const month = curr.periodMonth.substring(0, 3);
    if (!acc[month]) acc[month] = 0;
    acc[month] += Number(curr.netSalary);
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(chartDataMap).map(key => ({
    name: key,
    total: chartDataMap[key]
  }));

  if (loading) return <div className="p-8">Loading reports data...</div>;
  
  return (
    <div className="p-8 max-w-7xl text-slate-800">
      
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Payroll Reports</h1>
          <p className="text-slate-500">Financial archive and analysis center</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium text-sm transition-colors">
            <Download size={16} /> PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium text-sm transition-colors">
            <Download size={16} /> Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        
        {/* --- CARD 1: TOTAL TRANSACTIONS --- */}
        <div className="relative group bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-300 transition-colors cursor-default">
          <p className="text-sm text-slate-500 mb-2">Total Transactions</p>
          <p className="text-3xl font-bold text-slate-800">{totalTransactions}</p>

          <div className="absolute top-full left-0 mt-3 w-64 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Transaction Breakdown</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Paid</span><span>{paidCount}</span></div>
              <div className="flex justify-between"><span>Pending</span><span>{pendingCount}</span></div>
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between font-bold text-sm text-slate-800">
              <span>Total</span><span>{totalTransactions}</span>
            </div>
          </div>
        </div>

        {/* --- CARD 2: TOTAL PAID --- */}
        <div className="relative group bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-300 transition-colors cursor-default">
          <p className="text-sm text-slate-500 mb-2">Total Paid</p>
          <p className="text-3xl font-bold text-emerald-500">Rp {formatRp(totalPaid)}</p>

          <div className="absolute top-full left-0 mt-3 w-72 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Paid Salary Summary</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Paid Transactions</span><span>{paidCount}</span></div>
              <div className="flex justify-between"><span>Total Amount</span><span className="font-medium">Rp {formatRp(totalPaid)}</span></div>
              <div className="flex justify-between"><span>Average</span><span className="font-medium">Rp {formatRp(avgPaid)}</span></div>
            </div>
          </div>
        </div>

        {/* --- CARD 3: PENDING --- */}
        <div className="relative group bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-300 transition-colors cursor-default">
          <p className="text-sm text-slate-500 mb-2">Pending</p>
          <p className="text-3xl font-bold text-amber-500">{pendingCount}</p>

          <div className="absolute top-full right-0 mt-3 w-80 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Pending Payments</h4>
            
            <div className="space-y-3 text-sm text-slate-600 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-3 mb-2">
                <span className="text-slate-500 font-medium">Total Pending</span>
                <span className="font-bold text-slate-800">Rp {formatRp(totalPendingAmount)}</span>
              </div>
              
              {pendingReports.map((emp, index) => (
                <div key={index} className="flex justify-between gap-4">
                  <span className="truncate" title={emp.employeeName}>{emp.employeeName}</span>
                  <span className="font-medium whitespace-nowrap text-amber-600">Rp {formatRp(Number(emp.netSalary))}</span>
                </div>
              ))}

              {pendingReports.length === 0 && (
                <p className="text-slate-400 text-xs text-center py-2 bg-slate-50 rounded-lg">
                  Semua tagihan sudah dilunasi! 🎉
                </p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mb-8">
        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
          <BarChartIcon className="text-slate-400" size={20} /> Periodic Expenditure
        </h2>
        <div className="h-[300px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12}}
                  tickFormatter={(value) => `${value / 1000000}Jt`}
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  formatter={(value: any) => [`Rp ${formatRp(Number(value))}`, 'Total']}
                />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">Belum ada data grafik</div>
          )}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-bold">Transaction History</h2>
          <div className="flex gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search by name..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-64 outline-none focus:border-blue-500"
              />
            </div>
            
            {/* 👇 3. Dropdown Filter Divisi Diperbarui 👇 */}
            <select 
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500 max-w-[200px]"
            >
              <option value="All">All Departments</option>
              {[
                "Divisi Pengelolaan Pendapatan",
                "Divisi Pengadaan dan Sistem Informasi",
                "Divisi Hukum",
                "Divisi Sumber Daya Manusia dan Hubungan Masyarakat",
                "Divisi Perencanaan Strategis",
                "Divisi Layanan Telekomunikasi dan Informasi Badan Usaha"
              ].map((dept) => (
                <option key={dept} value={dept} title={dept}>
                  {/* Potong teks jika terlalu panjang agar dropdown tidak melebar */}
                  {dept.length > 25 ? dept.substring(0, 25) + "..." : dept}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
            <tr>
              <th className="p-4 font-medium">ID</th>
              <th className="p-4 font-medium">Employee</th>
              <th className="p-4 font-medium">Period</th>
              <th className="p-4 font-medium text-right">Net Salary</th>
              <th className="p-4 font-medium text-center">Status</th>
              <th className="p-4 font-medium text-center">Detail</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map((row) => (
              <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                <td className="p-4 font-medium text-slate-500">{row.transactionId}</td>
                <td className="p-4 font-medium text-slate-800">{row.employeeName}</td>
                <td className="p-4 text-slate-600">{row.periodMonth.substring(0,3)}/{row.periodYear}</td>
                <td className="p-4 font-bold text-slate-800 text-right">Rp {formatRp(Number(row.netSalary))}</td>
                <td className="p-4 text-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${row.status === 'paid' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {row.status}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button onClick={() => setSelectedTrx(row)} className="text-slate-400 hover:text-blue-600 transition-colors">
                    <FileText size={18} className="mx-auto" />
                  </button>
                </td>
              </tr>
            ))}
            {filteredReports.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Tidak ada data transaksi.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- POP-UP MODAL (TRANSACTION DETAIL) --- */}
      {selectedTrx && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Transaction Detail — {selectedTrx.transactionId}</h2>
              <button onClick={() => setSelectedTrx(null)} className="text-slate-400 hover:text-rose-500 transition-colors p-1 rounded-lg hover:bg-rose-50">
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <p className="text-slate-500 mb-1">Employee:</p>
                  <p className="font-bold text-slate-800">{selectedTrx.employeeName}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Status:</p>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase inline-block ${selectedTrx.status === 'paid' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {selectedTrx.status}
                  </span>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Period:</p>
                  <p className="font-bold text-slate-800">{selectedTrx.periodMonth} {selectedTrx.periodYear}</p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                <h3 className="font-bold text-sm mb-3">Income Components</h3>
                <div className="flex justify-between text-sm mb-4">
                  <span className="text-slate-600">Gross Salary</span>
                  <span className="font-medium">Rp {formatRp(Number(selectedTrx.grossSalary))}</span>
                </div>

                <h3 className="font-bold text-sm mb-3 pt-4 border-t border-slate-200">Deductions</h3>
                <div className="flex justify-between text-sm mb-6">
                  <span className="text-slate-600">Total Deductions</span>
                  <span className="font-medium text-rose-600">- Rp {formatRp(Number(selectedTrx.totalDeductions || selectedTrx.totalDeduction || 0))}</span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <h3 className="font-bold text-base">Net Salary</h3>
                  <span className="font-bold text-lg text-emerald-600">Rp {formatRp(Number(selectedTrx.netSalary))}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}