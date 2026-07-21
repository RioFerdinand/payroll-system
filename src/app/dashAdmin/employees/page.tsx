import { getEmployees } from "@/actions/employees"; 
import { Search } from "lucide-react";
import AddEmployeeButton from "./addEmployeeButton";
import EmployeeActionButtons from "./employeeAction";
import { getSalarySettings } from "@/app/actions/salarySettings";

// Paksa refresh agar data grade tidak nyangkut di cache Next.js
export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const { data: employeeList, success } = await getEmployees();

  const gradeRes = await getSalarySettings();
  const availableGrades = gradeRes?.grades || [];

  return (
    <div className="p-8">
      {/* Header & Button Tambah */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employees Data</h1>
          <p className="text-slate-500 text-sm">Manage your team members and their roles</p>
        </div>
        
        {/* Tombol dengan sabuk pengaman || [] */}  
        <AddEmployeeButton availableGrades={availableGrades || []} />
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search employee..." 
              className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-6 py-4">Full Name</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4">Bank</th>
              <th className="px-6 py-4">Divisi</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {employeeList?.map((emp: any) => (
              <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-800">{emp.full_Name}</td>
                <td className="px-6 py-4 text-slate-500 text-sm">{emp.email}</td>
                <td className="px-6 py-4 text-slate-600 text-sm">{emp.bank_name}</td>
                <td className="px-6 py-4 text-slate-600 text-sm">{emp.position}</td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] px-3 py-1.5 rounded-md font-bold uppercase tracking-wider ${
                    emp.status?.toLowerCase() === 'permanent' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    {emp.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <EmployeeActionButtons employee={emp} availableGrades={availableGrades || []} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}