"use client";

import { useState, useRef } from "react";
import { X, Upload, Loader2, FileCheck } from "lucide-react";
import { createLeaveRequest } from "@/app/actions/leave";

interface LeaveRequestModalProps {
  onClose: () => void;
}

export default function LeaveRequestModal({ onClose }: LeaveRequestModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fungsi untuk memicu klik pada input file tersembunyi
  const handleUploadBoxClick = () => {
    fileInputRef.current?.click();
  };

  // Fungsi saat user selesai memilih file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // Validasi ukuran (contoh: maks 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran file terlalu besar! Maksimal 5MB.");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    if (selectedFile) {
      formData.append("attachment", selectedFile);
    }

    const res = await createLeaveRequest(formData);

    if (res.success) {
      alert("Leave request submitted successfully!");
      onClose();
    } else {
      alert("Failed: " + res.error);
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">New Leave Request</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form className="p-6 space-y-5" onSubmit={handleSubmit}>
          
          {/* Type Dropdown */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
            <select name="type" required className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer">
              <option value="annual">Annual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="permission">Permission (Unpaid)</option>
            </select>
          </div>

          {/* Start Date & End Date Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
              <input 
                type="date" 
                name="startDate"
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
              <input 
                type="date" 
                name="endDate"
                required
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-600"
              />
            </div>
          </div>

          {/* Reason Textarea */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason</label>
            <textarea 
              name="reason"
              rows={3}
              required
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
              placeholder="Please describe the reason for your leave..."
            ></textarea>
          </div>

          {/* Attachments Area */}
          <div>
            <label className="flex justify-between items-end mb-1.5">
              <span className="block text-sm font-medium text-slate-700">Attachments <span className="text-slate-400 font-normal">(optional)</span></span>
              <span className="text-xs text-slate-400">Max 5MB</span>
            </label>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,image/*,.doc,.docx"
              className="hidden" 
            />
            <div 
              onClick={handleUploadBoxClick}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group
                ${selectedFile 
                  ? "border-emerald-400 bg-emerald-50/30" 
                  : "border-slate-300 hover:bg-slate-50 hover:border-blue-400"
                }`}
            >
              {selectedFile ? (
                <>
                  <FileCheck className="text-emerald-500 mb-2" size={28} />
                  <p className="text-sm text-emerald-700 font-semibold truncate max-w-xs">{selectedFile.name}</p>
                  <p className="text-xs text-slate-400 mt-1">Click again to change file</p>
                </>
              ) : (
                <>
                  <Upload className="text-slate-400 group-hover:text-blue-500 mb-2 transition-colors" size={28} />
                  <p className="text-sm text-slate-600 font-medium">Click to upload (PDF, image, or document)</p>
                </>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-2">
            <button 
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors flex items-center gap-2 disabled:bg-blue-400"
            >
              {isLoading && <Loader2 size={16} className="animate-spin" />}
              {isLoading ? "Submitting..." : "Submit"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}