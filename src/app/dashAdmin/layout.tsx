import Link from "next/link";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen p-6 overflow-y-auto">
        <div className="flex items-center gap-4">
       {/* Judul dll */}
        <div className="flex-1 text-slate-500 text-sm font-medium">
          Payroll Management System
        </div>

    <Link href="/dashAdmin/profile" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden hover:ring-2 hover:ring-blue-500 transition-all cursor-pointer">
        <svg className="w-full h-full text-slate-600 mt-2" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
    </Link>
      </div>  
        {children}
      </main>
    </div>
  );
}