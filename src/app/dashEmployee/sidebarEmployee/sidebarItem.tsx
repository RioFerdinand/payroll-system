import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface SidebarItemProps {
    href: string;
    icon: LucideIcon;
    label: string;
    isActive?: boolean;
    isOpen: boolean;
}

export default function SidebarItem({ href, icon: Icon, label, isActive, isOpen }: SidebarItemProps) {
  return (
    <Link 
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        isActive 
          ? "bg-blue-600/10 text-white-500 shadow-md" 
          : "text-gray-400 hover:bg-slate-800 hover:text-white"
      }
          ${!isOpen && "justify-center"}
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </Link>
  );
}