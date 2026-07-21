"use client";

import { useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { deleteEmployee } from "@/app/actions/employees";
import EditEmployeeModal from "./editEmployee";

export default function EmployeeActionButtons({ employee, availableGrades }: { employee: any, availableGrades: any[] }) {
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus data ${employee.full_Name}?`);
    if (confirmed) {
      setIsDeleting(true);
      const res = await deleteEmployee(employee.id);
      if (res.success) { router.refresh(); } else { alert("Gagal menghapus data!"); }
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex justify-end gap-2">
        <button onClick={() => setIsEditOpen(true)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
          <Edit size={16} />
        </button>
        <button onClick={handleDelete} disabled={isDeleting} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50">
          <Trash size={16} />
        </button>
      </div>

      <EditEmployeeModal 
        employee={employee} 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        onSuccess={() => { setIsEditOpen(false); router.refresh(); }} 
        availableGrades={availableGrades || []} 
      />
    </>
  );
}