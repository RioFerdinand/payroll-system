import { Users, Banknote, Clock, AlertCircle } from "lucide-react";
import SalaryChart from "../../components/dashboard/salaryChart";
import { getDashboardData } from "../actions/dashboard";
import { getDashboardStats } from "@/app/actions/payroll";

export default async function DashboardPage() {
  const response = await getDashboardData();
  const { success, recentTransactions, newEmployees, error } = response;
  const detailedStatsRes = await getDashboardStats();
  const detailedStats = detailedStatsRes.success ? detailedStatsRes.data : null;
  const stats = await getDashboardStats();
  const chartData = stats.data?.chartData || [];

  if (!success) return <div className="p-8 text-red-500">Error: {error}</div>;

  const formatRp = (angka: number) => new Intl.NumberFormat("id-ID").format(angka || 0);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back! Here is your payroll overview.</p>
      </div>
      
      {/* --- STATS CARDS SECTION DENGAN HOVER POP-UP --- */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        
        {/* CARD 1: TOTAL EMPLOYEES */}
        <div className="relative group bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:border-slate-300 transition-colors cursor-default">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-2 font-medium">Total Employees</p>
              <p className="text-3xl font-bold text-slate-800">{detailedStats?.employees.total || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users size={24} />
            </div>
          </div>
          {/* Pop-up Employees */}
          <div className="absolute top-full left-0 mt-3 w-64 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Employees by Department</h4>
            <div className="space-y-2 text-sm text-slate-600">
              {detailedStats?.employees.departments?.map((dept: any, index: number) => (
                <div key={index} className="flex justify-between">
                  <span>{dept.department || "Unassigned"}</span>
                  <span className="font-medium">{dept.count}</span>
                </div>
              ))}
              {(!detailedStats?.employees.departments || detailedStats.employees.departments.length === 0) && (
                 <p className="text-slate-400 text-xs italic">Belum ada departemen</p>
              )}
            </div>
            <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between font-bold text-sm text-slate-800">
              <span>Total</span><span>{detailedStats?.employees.total || 0}</span>
            </div>
          </div>
        </div>

        {/* CARD 2: TOTAL PAID SALARY */}
        <div className="relative group bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-slate-300 transition-colors cursor-default">
          <div className="flex justify-between items-start mt-2">
            <div>
              <p className="text-sm text-slate-500 font-medium">Total Paid Salary</p>
              <p className="text-3xl font-bold text-slate-800">
                Rp {((detailedStats?.paid.total || 0) / 1000000).toFixed(0)}Jt
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <Banknote size={24} />
            </div>
          </div>
          {/* Pop-up Paid Salary */}
          <div className="absolute top-full left-0 mt-3 w-72 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Paid Salary Summary</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Transactions</span><span>{detailedStats?.paid.transactions || 0}</span></div>
              <div className="flex justify-between"><span>Total Amount</span><span className="font-medium">Rp {formatRp(detailedStats?.paid.total || 0)}</span></div>
              <div className="flex justify-between"><span>Average</span><span className="font-medium">Rp {formatRp(detailedStats?.paid.average || 0)}</span></div>
            </div>
          </div>
        </div>

        {/* CARD 3: OVERTIME EMPLOYEES */}
        <div className="relative group bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-slate-300 transition-colors cursor-default">
          <div className="flex justify-between items-start mt-2">
            <div>
              <p className="text-sm text-slate-500 mb-2 font-medium">Overtime Employees</p>
              <p className="text-3xl font-bold text-slate-800">{detailedStats?.overtime.records || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Clock size={24} />
            </div>
          </div>
          {/* Pop-up Overtime */}
          <div className="absolute top-full left-0 mt-3 w-64 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Overtime Overview</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Total Records</span><span>{detailedStats?.overtime.records || 0}</span></div>
              <div className="flex justify-between"><span>Total Hours</span><span>{detailedStats?.overtime.totalHours || 0}h</span></div>
              <div className="flex justify-between"><span>Avg / Record</span><span>{(detailedStats?.overtime.average || 0).toFixed(1)}h</span></div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-100">
              Note: Overtime does not affect BLU salary.
            </p>
          </div>
        </div>

        {/* CARD 4: PENDING SALARY */}
        <div className="relative group bg-white p-8 rounded-xl shadow-sm border border-gray-100 hover:border-slate-300 transition-colors cursor-default">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-slate-500 mb-2 font-medium">Pending Salary</p>
              <p className="text-3xl font-bold text-slate-800">{detailedStats?.pending?.count || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <AlertCircle size={24} />
            </div>
          </div>

          {/* Pop-up Pending */}  
          <div className="absolute top-full right-0 mt-3 w-72 bg-white border border-slate-100 shadow-xl rounded-xl p-5 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <h4 className="font-bold text-sm text-slate-800 mb-3">Pending Details</h4>
            <div className="space-y-3 text-sm text-slate-600 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
              {detailedStats?.pending?.list?.map((emp: any, index: number) => (
                <div key={index} className="flex justify-between gap-4 border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                  <span className="truncate" title={emp.name}>{emp.name}</span>
                  <span className="font-medium whitespace-nowrap text-rose-600">Rp {formatRp(emp.amount)}</span>
                </div>
              ))}
              
              {(!detailedStats?.pending?.list || detailedStats.pending.list.length === 0) && (
                 <p className="text-slate-400 text-xs text-center py-2 bg-slate-50 rounded-lg">
                   Semua karyawan sudah dibayar! 🎉
                 </p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Salary Chart */}
      <div className="mt-8">
        <SalaryChart chartData={chartData} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        
        {/* Recent Transactions Section */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h2 className="font-bold text-lg mb-6 text-slate-800 text-left">Last Transactions</h2>
          <div className="space-y-4 flex-1">
            {recentTransactions?.map((tx: any) => (
              <div key={tx.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg transition-colors border-b border-gray-50 last:border-0">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold uppercase">
                    {tx.employeeName[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{tx.employeeName}</p>
                    <p className="text-[10px] text-slate-500">{tx.period}</p>
                  </div>
                </div>
                <p className="font-bold text-slate-900 text-sm">
                  Rp {Number(tx.amount).toLocaleString('id-ID')}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* New Employees Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
          <h2 className="font-bold text-lg mb-6 text-slate-800 text-left">New Employees</h2>
          <div className="space-y-6 flex-1">
            {newEmployees?.map((emp: any) => (
              <div key={emp.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600 border border-slate-200 uppercase">
                    {emp.full_Name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{emp.full_Name}</p>
                    <p className="text-[10px] text-slate-500 truncate max-w-[80px]">{emp.position || "Staff"}</p>
                  </div>
                </div>
                <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold uppercase ${
                  emp.status === 'permanent' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {emp.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}