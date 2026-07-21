"use client";

import { useState, useEffect } from "react";
import { User, Briefcase, UserPlus, X, Edit2 } from "lucide-react";
import { updateEmployee } from "@/app/actions/employees";

interface EditEmployeeModalProps {
  employee: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  availableGrades: any[];
}

export default function EditEmployeeModal({ employee, isOpen, onClose, onSuccess, availableGrades }: EditEmployeeModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const formatDbDate = (dbDate: Date | null) => {
    if (!dbDate) return "";
    return new Date(dbDate).toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    full_Name: "", email: "", phone: "", position: "", grade_id: "", 
    status: "", bank_name: "", bank_account_number: "", join_date: "",
  });

  useEffect(() => {
    if (employee && isOpen) {
      setFormData({
        full_Name: employee.full_Name || "", email: employee.email || "", phone: employee.phone || "",
        position: employee.position || "", grade_id: employee.grade_id || "", status: employee.status || "permanent",
        bank_name: employee.bank_name || "", bank_account_number: employee.bank_account_number || "",
        join_date: formatDbDate(employee.join_date || employee.join_Date), 
      });
      setError(null);
    }
  }, [employee, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "phone" || name === "bank_account_number") {
      const onlyNums = value.replace(/[^0-9]/g, "");
      if (onlyNums.length > 13) return;
      if (name === "bank_account_number" && onlyNums.length > 0 && onlyNums.length < 10) {
        setError("Nomor rekening harus minimal 10 digit");
      } else { setError(null); }
      setFormData({ ...formData, [name]: onlyNums });
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const submitData = new FormData();
      Object.entries(formData).forEach(([key, value]) => submitData.append(key, value));
      const response = await updateEmployee(employee.id, submitData);
      if (response.success) { onSuccess(); } else { setError(response.error || "Gagal mengupdate karyawan"); }
    } catch (err) { setError("Terjadi kesalahan koneksi"); } finally { setIsLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-300">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 flex justify-between items-center text-white flex-shrink-0">
          <div><h2 className="text-2xl font-extrabold flex items-center gap-3"><Edit2 size={24} /> Edit Employee</h2></div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 md:p-8 space-y-8 overflow-y-auto">
            {error && <div className="p-3 bg-red-50 text-blue-600 rounded-xl text-sm font-medium">{error}</div>}

            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3 pb-2 border-b border-slate-100"><User className="text-blue-600" size={20} /> Informasi Pribadi</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Full Name" name="full_Name" value={formData.full_Name} onChange={handleChange} required />
                <InputField label="Email Address" name="email" value={formData.email} onChange={handleChange} type="email" required />
                <InputField label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} type="tel" required />
                <InputField label="Join Date" name="join_date" value={formData.join_date} onChange={handleChange} type="date" required />
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3 pb-2 border-b border-slate-100"><Briefcase className="text-blue-600" size={20} /> Detail Profesional</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Position</label>
                <select name="position" required value={formData.position} onChange={handleChange} className="w-full px-4 py-2 border text-black border-slate-300 rounded-lg text-sm bg-white">
                <option value="" disabled>Pilih Divisi...</option>
                <option value="Divisi Perencanaan Strategis">Divisi Perencanaan Strategis</option>
                <option value="Divisi Sumber Daya Manusia dan Hubungan Masyarakat">Divisi Sumber Daya Manusia dan Hubungan Masyarakat</option>
                <option value="Divisi Hukum">Divisi Hukum</option>
                <option value="Divisi Pengadaan dan Sistem Informasi">Divisi Pengadaan dan Sistem Informasi</option>
                <option value="Divisi Pengelolaan Pendapatan">Divisi Pengelolaan Pendapatan</option>
                <option value="Divisi Perbendaharaan dan Investasi">Divisi Perbendaharaan dan Investasi</option>
                <option value="Divisi Penyusunan Anggaran dan Akuntansi">Divisi Penyusunan Anggaran dan Akuntansi</option>
                <option value="Divisi Manajemen Risiko">Divisi Manajemen Risiko</option>
                <option value="Divisi Satelit">Divisi Satelit</option>
                <option value="Divisi Infrastruktur Lastmile/Blackhaul">Divisi Infrastruktur Lastmile/Blackhaul</option>
                <option value="Divisi Infrastruktur Backbone">Divisi Infrastruktur Backbone</option>
                <option value="Divisi Layanan Telekomunikasi dan Informasi Masyarakat">Divisi Layanan Telekomunikasi dan Informasi Masyarakat</option>
                <option value="Divisi Layanan Telekomunikasi dan Informasi Pemerintah">Divisi Layanan Telekomunikasi dan Informasi Pemerintah</option>
                <option value="Divisi Layanan Telekomunikasi dan Informasi Badan Usaha I">Divisi Layanan Telekomunikasi dan Informasi Badan Usaha I</option>
                <option value="Divisi Layanan Telekomunikasi dan Informasi Badan Usaha II ">Divisi Layanan Telekomunikasi dan Informasi Badan Usaha II </option>
                </select>
                              </div>
                              <div> 
                                <label className=" font-semibold block text-sm text-slate-700 mb-1.5">Salary Grade</label>
                                <select name="grade_id" required value={formData.grade_id} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm text-black bg-white">
                                  <option value="" disabled>Pilih Grade...</option>
                                  {(availableGrades || []).map((grade: any) => (
                                    <option  className = "text-black" key={grade.id} value={grade.id}>{grade.name} — Rp {new Intl.NumberFormat("id-ID").format(grade.basicSalary || 0)}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Employment Status</label>
                                <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm bg-white text-black" required>
                                  <option value="permanent">Permanent</option>
                                </select>
                              </div>
                              <InputField label="Bank Name" name="bank_name" value={formData.bank_name} onChange={handleChange} required />
                              <InputField label="Bank Account" name="bank_account_number" value={formData.bank_account_number} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-5 border-t border-slate-100 bg-gray-50 flex-shrink-0">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-slate-600 hover:bg-slate-200">Cancel</button>
            <button type="submit" disabled={isLoading} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl">{isLoading ? "Saving..." : "Save Changes"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InputField({ label, name, value, onChange, placeholder, type = "text", required = false }: any) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <input 
        type={type} 
        name={name} 
        value={value || ""} 
        onChange={onChange} 
        placeholder={placeholder}
        required={required} 
        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-black placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
      />
    </div>
  );
}