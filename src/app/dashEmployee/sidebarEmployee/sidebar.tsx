"use client"; // Wajib ditambahkan di baris paling atas!

import { useState } from "react";
import Link from "next/link";
import { Menu, Home, CalendarClock, FileText, LogOut, Receipt } from "lucide-react"; 
import { logoutUser } from "@/app/actions/auth"; 
import Image from "next/image";


export default function SidebarEmployee() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <aside 
      className={`${isOpen ? "w-64" : "w-20"} bg-[#0f172a] transition-all duration-300 flex flex-col shrink-0 print:hidden`}
    >
      {/* Logo Section & Toggle Button */}
      <div className="p-4 flex items-center justify-between border-b border-slate-800 h-20">
        
        {isOpen && (
          <div className="flex items-center overflow-hidden">
            {/* Lebar container ditambah menjadi w-32 (128px) dan tinggi h-12 (48px) */}
            <div className="w-44 h-14 flex items-center justify-center shrink-0 relative bg-white rounded-md p-1.5 shadow-sm">
              <Image 
                src="/image/logobakti.png" 
                alt="Logo BAKTI" 
                width={176} 
                height={56} 
                className="object-contain w-full h-full"
              />
            </div>
          </div>
        )}

        {/* Tombol Hamburger */}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className={`p-2 text-gray-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors ${!isOpen && "mx-auto"}`}
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Navigation Menus */}
      <nav className="flex-1 p-4 space-y-2 overflow-hidden">
        
        {/* Menu Dashboard */}
        <Link href="/dashEmployee" className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-white-600 hover:text-blue-600 transition-colors group">
          <Home size={20} className="shrink-0" />
          {isOpen && <span className="whitespace-nowrap">Dashboard</span>}
        </Link>

        {/* Menu Absence */}
        <Link href="/dashEmployee/absenceEmployee" className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-white-600 hover:text-blue-600 transition-colors group">
          <CalendarClock size={20} className="shrink-0" />
          {isOpen && <span className="whitespace-nowrap">Absence</span>}
        </Link>

        <Link href="/dashEmployee/leaveRequest" className="flex items-center gap-3 p-3 rounded-lg hover:bg-blue-50 text-white-600 hover:text-blue-600 transition-colors group">
          <FileText size={20} className="shrink-0" />
          {isOpen && <span className="whitespace-nowrap">Leave Request</span>}
        </Link>

        {/* Menu Payslip */}
        <Link 
          href="/dashEmployee/paySlip" 
          className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition-colors"
        >
          <Receipt size={20} />
          <span className="font-medium">Payslip</span>
        </Link>
      </nav>

      {/* Logout Section */}
      <div className="mt-auto p-4 border-t border-slate-800">
        <button 
          onClick={() => logoutUser()} 
          className={`flex items-center gap-3 p-3 w-full rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors group ${!isOpen && "justify-center"}`}
        >
          <LogOut size={20} className="shrink-0 group-hover:-translate-x-1 transition-transform" />
          {isOpen && <span className="whitespace-nowrap font-medium">Logout</span>}
        </button>
      </div>
    </aside>
  );
}