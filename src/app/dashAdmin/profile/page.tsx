"use client";

import { useState } from "react";
import { User, Shield, Activity, Eye, EyeOff, Edit3, CheckCircle2, Lock, Smartphone } from "lucide-react";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("security");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  return (
    <div className="p-8 max-w-6xl mx-auto text-slate-800">
      {/* Header Halaman */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Profile</h1>
        <p className="text-slate-500">Manage your identity, security, and activity logs.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* --- KOLOM KIRI: KARTU PROFIL --- */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 text-center">
            
            {/* Avatar & Badge */}
            <div className="relative inline-block mb-4">
              <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-md mx-auto overflow-hidden">
                {/* Ilustrasi Avatar Sementara (Bisa diganti image Next.js nanti) */}
                <svg className="w-full h-full text-slate-400 mt-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
              <div className="absolute bottom-1 right-1 bg-white rounded-full p-0.5">
                <CheckCircle2 size={20} className="text-emerald-500 fill-emerald-100" />
              </div>
            </div>

            {/* Nama & Role */}
            <h2 className="text-xl font-bold text-slate-800">Kepala HR</h2>
            <p className="text-sm text-slate-500 mb-4">superadmin@payroll.com</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-100 mb-6">
              <Shield size={14} /> Super Admin
            </span>

            {/* List Detail Info */}
            <div className="space-y-3 text-sm text-left mb-6">
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Employee ID</span>
                <span className="font-bold text-slate-800">ADM-001</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Department</span>
                <span className="font-bold text-slate-800">Human Resources</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 pb-2">
                <span className="text-slate-500">Joined</span>
                <span className="font-bold text-slate-800">Jan 2020</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-slate-500">Last Active</span>
                <span className="font-bold text-slate-800">Just now</span>
              </div>
            </div>

            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors">
              <User size={16} /> Edit Profile
            </button>
          </div>
        </div>

        {/* --- KOLOM KANAN: KONTEN TAB --- */}
        <div className="md:col-span-2">
          
          {/* Navigasi Tab */}
          <div className="flex bg-white rounded-xl border border-slate-100 p-1 mb-6 shadow-sm">
            <button 
              onClick={() => setActiveTab("security")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-colors ${activeTab === "security" ? "bg-slate-50 text-slate-800 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Lock size={18} /> Security
            </button>
            <button 
              onClick={() => setActiveTab("activity")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-lg transition-colors ${activeTab === "activity" ? "bg-slate-50 text-slate-800 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Activity size={18} /> Activity Logs
            </button>
          </div>

          {/* KONTEN: SECURITY */}
          {activeTab === "security" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              {/* Form Ganti Password */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="text-lg font-bold flex items-center gap-2 mb-1">
                  <Lock className="text-blue-600" size={20} /> Change Password
                </h3>
                <p className="text-sm text-slate-500 mb-6">Update your password regularly to keep your account secure.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Current Password</label>
                    <div className="relative">
                      <input 
                        type={showCurrentPass ? "text" : "password"} 
                        placeholder="Enter current password" 
                        className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      />
                      <button type="button" onClick={() => setShowCurrentPass(!showCurrentPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        {showCurrentPass ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">New Password</label>
                      <div className="relative">
                        <input 
                          type={showNewPass ? "text" : "password"} 
                          placeholder="Enter new password" 
                          className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                        />
                        <button type="button" onClick={() => setShowNewPass(!showNewPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                      <input 
                        type={showNewPass ? "text" : "password"} 
                        placeholder="Re-enter new password" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-colors shadow-sm">
                    Update Password
                  </button>
                </div>
              </div>

              {/* 2FA Section */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="text-lg font-bold flex items-center gap-2 mb-1">
                  <Smartphone className="text-blue-600" size={20} /> Two-Factor Authentication
                </h3>
                <p className="text-sm text-slate-500 mb-6">Add an extra layer of security to your account.</p>
                
                <div className="flex items-center justify-between p-4 border border-emerald-100 bg-emerald-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                      <Shield size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-emerald-800 text-sm">2FA is Active</h4>
                      <p className="text-xs text-emerald-600 mt-0.5">Your account is secured with authenticator app.</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 bg-white border border-emerald-200 text-emerald-700 rounded-lg text-sm font-bold hover:bg-emerald-100 transition-colors shadow-sm">
                    Manage 2FA
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* KONTEN: ACTIVITY LOGS */}
          {activeTab === "activity" && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <h3 className="text-lg font-bold mb-6">Recent Activities</h3>
               <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-blue-50"></div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Logged in to the system</p>
                      <p className="text-xs text-slate-500 mt-0.5">Today, 08:30 AM • IP: 192.168.1.1</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50"></div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Disbursed April 2026 Payroll</p>
                      <p className="text-xs text-slate-500 mt-0.5">Yesterday, 15:45 PM</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-amber-500 ring-4 ring-amber-50"></div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Updated employee data (Emiya Shirou)</p>
                      <p className="text-xs text-slate-500 mt-0.5">2 days ago, 11:20 AM</p>
                    </div>
                  </div>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}