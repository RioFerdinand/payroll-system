"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  Banknote, 
  FileText, 
  LogOut,
  Menu,
  Layers
} from "lucide-react";
import SidebarItem from "@/components/SidebarItem";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/app/actions/auth";
import Image from "next/image";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.push("/login");
    router.refresh();
  };
  
  const menuItems = [
    { href: "/dashAdmin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashAdmin/employees", icon: Users, label: "Employees Data" },
    { href: "/dashAdmin/attendance", icon: CalendarCheck, label: "Attendance" },
    { href: "/dashAdmin/salaryGrades", icon: Layers, label: "Salary Grades" }, 
    { href: "/dashAdmin/payroll", icon: Banknote, label: "Run Payroll" },
    { href: "/dashAdmin/reports", icon: FileText, label: "Reports" },
  ];

  return (
    <aside 
      className={`${isOpen ? "w-64" : "w-20"} bg-[#0f172a] transition-all duration-300 flex flex-col shrink-0`}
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
      <nav className="flex flex-col gap-2 p-4 flex-1 overflow-y-auto">
        {menuItems.map((item) => (
          <SidebarItem 
            key={item.href}
            {...item}
            isActive={pathname === item.href}
            isOpen={isOpen}
          />
        ))}
      </nav>

      {/* Logout Section */}
      <div className="mt-auto p-4 border-t border-slate-800">
        <button 
          className={`flex items-center gap-3 p-3 w-full text-gray-400 hover:text-red-400 hover:bg-slate-800/50 rounded-lg transition-colors ${!isOpen && "justify-center"}`} 
          onClick={handleLogout}
        >
          <LogOut size={20} className="shrink-0" />
          {isOpen && <span className="font-medium whitespace-nowrap">Logout</span>}
        </button>
      </div>
    </aside>
  );
}