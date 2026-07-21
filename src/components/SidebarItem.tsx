import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface SidebarItemProps {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  isOpen: boolean;
}

export default function SidebarItem({ href, icon: Icon, label, isActive, isOpen }: SidebarItemProps) {
  return (
    <Link 
      href={href} 
      className={`flex items-center gap-3 p-3 rounded-lg transition-colors group
        ${isActive 
          ? "bg-blue-600/10 text-blue-500" 
          : "text-gray-400 hover:bg-slate-800 hover:text-white"
        }
        ${!isOpen && "justify-center"}
      `}
    >
      <Icon size={20} className="shrink-0" />
      {isOpen && <span className="font-medium whitespace-nowrap">{label}</span>}
    </Link>
  );
}