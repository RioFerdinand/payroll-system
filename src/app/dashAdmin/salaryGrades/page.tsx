"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Layers, Percent, X, Loader2, DollarSign } from "lucide-react";
import { 
  getSalarySettings, createDeductionComponent, createSalaryGrade,
  updateDeductionComponent, deleteDeductionComponent,
  updateSalaryGrade, deleteSalaryGrade, globalSalarySettings
} from "@/app/actions/salarySettings";

export default function SalaryGradesPage() {
  const [activeTab, setActiveTab] = useState<"grades" | "deductions" | "salary">("grades");
  const [grades, setGrades] = useState<any[]>([]);
  const [deductions, setDeductions] = useState<any[]>([]);
  const [rmSalary, setRMSalary] = useState<string | number>(0);
  const [allowance, setAllowance] = useState<string | number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals State
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [isDeductionModalOpen, setIsDeductionModalOpen] = useState(false);

  // Edit Mode Trackers
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null);
  const [editingDeductionId, setEditingDeductionId] = useState<string | null>(null);

  // Grade Form State
  const [gradeName, setGradeName] = useState("");
  const [gradeBaseSalary, setGradeBaseSalary] = useState("");
  const [selectedDeductions, setSelectedDeductions] = useState<string[]>([]);

  // Deduction Form State
  const [decName, setDecName] = useState("");
  const [decType, setDecType] = useState("Percent");
  const [decValue, setDecValue] = useState("");

  const formatRp = (angka:any) => {
    const validNumber = Number(angka) || 0;
    return new Intl.NumberFormat("id-ID").format(validNumber);
  }
  const fetchData = async () => {
    setIsLoading(true);
    const res = await getSalarySettings();
    if (res.success) {
      setGrades(res.grades || []);
      setDeductions(res.deductions || []);
    }
    setIsLoading(false);
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchData(); }, []);

  const openNewDeduction = () => {
    setEditingDeductionId(null);
    setDecName(""); 
    setDecType("Percent"); 
    setDecValue("");
    setIsDeductionModalOpen(true);
  };

  const openEditDeduction = (dec: any) => {
    setEditingDeductionId(dec.id);
    setDecName(dec.name);
    setDecType(dec.type); 
    setDecValue(dec.value ? dec.value.toString() : "");
    setIsDeductionModalOpen(true);
  };

  const handleDeductionSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    
    // Tentukan apakah ini Create atau Update
    const res = editingDeductionId 
      ? await updateDeductionComponent(editingDeductionId, formData)
      : await createDeductionComponent(formData);
    
    if (res.success) {
      setIsDeductionModalOpen(false);
      fetchData();
    } else { alert(res.error); }
    setIsSubmitting(false);
  };

  const handleDeleteDeduction = async (id: string) => {
    if (!confirm("Yakin ingin menghapus potongan ini?")) return;
    const res = await deleteDeductionComponent(id);
    if (res.success) fetchData();
    else alert(res.error);
  };

const handleSaveSalaryConfig = async () => {
    setIsSubmitting(true);
    try {
      const res = await globalSalarySettings(Number(rmSalary), Number(allowance));
      
      if (res.success) {
        alert("Konfigurasi Gaji berhasil disimpan!");
      } else {
        alert("Gagal menyimpan: " + (res.error || "Terjadi kesalahan sistem."));
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menghubungi server.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const openNewGrade = () => {
    setEditingGradeId(null);
    setGradeName(""); setGradeBaseSalary(""); setSelectedDeductions([]);
    setIsGradeModalOpen(true);
  };

  const openEditGrade = (grade: any) => {
    setEditingGradeId(grade.id);
    setGradeName(grade.name || "");
    setGradeBaseSalary(grade.basicSalary ? grade.basicSalary.toString() : 0);
    
  const usedIds = (grade.deductions || [])
      .map((dName: string) => deductions.find(d => d.name === dName)?.id)
      .filter(Boolean);
      
    setSelectedDeductions(usedIds);
    setIsGradeModalOpen(true);
  };

  const handleGradeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const payload = { name: gradeName, basicSalary: Number(gradeBaseSalary), deductionIds: selectedDeductions };
    const res = editingGradeId
      ? await updateSalaryGrade(editingGradeId, payload)
      : await createSalaryGrade(payload);

    if (res.success) {
      setIsGradeModalOpen(false);
      fetchData();
    } else { alert(res.error); }
    setIsSubmitting(false);
  };

  const handleDeleteGrade = async (id: string) => {
    if (!confirm("Yakin ingin menghapus Grade ini?")) return;
    const res = await deleteSalaryGrade(id);
    if (res.success) fetchData();
    else alert(res.error);
  };

  const toggleDeduction = (id: string) => {
    setSelectedDeductions(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };
  return (
    <div className="p-8 max-w-7xl text-slate-800 animate-in fade-in duration-300">
      
      {/* HEADER & TABS */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Salary Grades & Deductions</h1>
        <p className="text-slate-500">Define salary grades and configure deduction components used during payroll</p>
      </div>

      <div className="flex bg-slate-100 p-1 rounded-xl w-fit gap-1 mb-8">
        <button onClick={() => setActiveTab("grades")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "grades" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
          <Layers size={16} /> Salary Grades
        </button>
        <button onClick={() => setActiveTab("deductions")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "deductions" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
          <Percent size={16} /> Deduction Components
        </button>
        <button onClick={() => setActiveTab("salary")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "salary" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
          <DollarSign size={16} /> Salary Configuration
        </button>
      </div>

      {/* TAB 1: SALARY GRADES */}
      {activeTab === "grades" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Salary Grades</h2>
            <button onClick={openNewGrade} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-colors">
              <Plus size={16} /> New Grade
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 text-slate-500 text-left border-b border-slate-100">
              <tr>
                <th className="p-4 pl-6 font-medium">Grade</th>
                <th className="p-4 font-medium">Base Salary</th>
                <th className="p-4 font-medium">Deductions Applied</th>
                <th className="p-4 pr-6 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></td></tr>
              ) : grades.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-500">Belum ada data Grade.</td></tr>
              ) : (
                grades.map((grade) => (
                  <tr key={grade.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 pl-6 font-semibold text-slate-700">{grade.name}</td>
                    <td className="p-4 font-medium text-slate-800">Rp {formatRp(grade.basicSalary)}</td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {grade.deductions?.map((dec: string, idx: number) => (
                          <span key={idx} className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-md">{dec}</span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex items-center justify-center gap-3">
                        <button onClick={() => openEditGrade(grade)} className="text-slate-400 hover:text-blue-600 transition-colors p-1 hover:bg-blue-50 rounded-lg"><Pencil size={16} /></button>
                        <button onClick={() => handleDeleteGrade(grade.id)} className="text-slate-400 hover:text-rose-600 transition-colors p-1 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: DEDUCTIONS */}
      {activeTab === "deductions" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Deduction Components</h2>
            <button onClick={openNewDeduction} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition-colors">
              <Plus size={16} /> New Deduction
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50/50 text-slate-500 text-left border-b border-slate-100">
              <tr>
                <th className="p-4 pl-6 font-medium">Name</th>
                <th className="p-4 font-medium text-center">Type</th>
                <th className="p-4 font-medium text-center">Value</th>
                <th className="p-4 pr-6 font-medium text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-500" /></td></tr>
              ) : deductions.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-500">Belum ada komponen potongan.</td></tr>
              ) : (
                deductions.map((dec) => (
                  <tr key={dec.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 pl-6 font-semibold text-slate-700">{dec.name}</td>
                    <td className="p-4 text-center">
                      <span className="inline-flex items-center gap-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-md shadow-sm">{dec.type}</span>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-800">
                      {dec.type === "Percent" ? `${dec.value}%` : `Rp ${formatRp(dec.value)}`}
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex items-center justify-center gap-3">
                        <button onClick={() => openEditDeduction(dec)} className="text-slate-400 hover:text-blue-600 transition-colors p-1 hover:bg-blue-50 rounded-lg"><Pencil size={16} /></button>
                        <button onClick={() => handleDeleteDeduction(dec.id)} className="text-slate-400 hover:text-rose-600 transition-colors p-1 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: SALARY CONFIGURATION */}
      {activeTab === "salary" && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Salary Configuration</h2>
          </div>
          <div className="p-6 space-y-6 max-w-2xl">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Gaji RM (RM Salary)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">Rp</span>
                <input
                  type="string"
                  value={rmSalary}
                  onChange={(e) => setRMSalary(e.target.value === "" ? "" : Number(e.target.value))}
                  className="pl-12 pr-4 py-2.5 w-full border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Insentif (Allowance)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-medium">Rp</span>
                <input
                  type="string"
                  value={allowance}
                  onChange={(e) => setAllowance(e.target.value === "" ? "" : Number(e.target.value))}
                  className="pl-12 pr-4 py-2.5 w-full border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSaveSalaryConfig}
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors text-sm"
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <DollarSign size={16} />
                )}
                Save Configuration
              </button>
            </div>  

          </div>
        </div>
      )}

      {/* MODAL DEDUCTION */}
      {isDeductionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{editingDeductionId ? "Edit" : "New"} Deduction</h2>
              <button onClick={() => setIsDeductionModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleDeductionSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Component Name</label>
                <input name="name" value={decName} onChange={e => setDecName(e.target.value)} required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                  <select name="type" value={decType} onChange={e => setDecType(e.target.value)} className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                    <option value="Percent">Percent (%)</option>
                    <option value="Fixed">Fixed Amount (Rp)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Value</label>
                  <input name="value" value={decValue} onChange={e => setDecValue(e.target.value)} type="number" step="0.1" required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsDeductionModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GRADE */}
      {isGradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">{editingGradeId ? "Edit" : "New"} Grade</h2>
              <button onClick={() => setIsGradeModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleGradeSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Grade Name</label>
                <input value={gradeName} onChange={(e) => setGradeName(e.target.value)} required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Base Salary (Rp)</label>
                <input value={gradeBaseSalary} onChange={(e) => setGradeBaseSalary(e.target.value)} type="number" required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="pt-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Apply Deductions</label>
                <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                  {deductions.map(dec => (
                    <label key={dec.id} className="flex items-center gap-3 p-2 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                      <input 
                        type="checkbox" 
                        checked={selectedDeductions.includes(dec.id)}
                        onChange={() => toggleDeduction(dec.id)}
                        className="w-4 h-4 rounded text-blue-600" 
                      />
                      <span className="text-sm font-medium text-slate-700">{dec.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsGradeModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}