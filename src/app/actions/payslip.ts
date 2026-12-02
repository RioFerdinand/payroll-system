"use server";

import { db } from "@/db";
import { reports, employees, payrollTransactions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { cookies } from "next/headers";

export async function getPayslipDetail(reportID: string){
    try {
        const cookieStore = await cookies();
        const sessionCookie = cookieStore.get("user_session");
        if (!sessionCookie) return { success: false, error: "Sesi telah habis. Silakan login kembali." };
        
        const session = JSON.parse(sessionCookie.value);
        const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
        const employee = empData[0];
        if (!employee) return { success: false, error: "Data karyawan tidak ditemukan." };
        
        // 1. Cari data base di tabel 'reports' menggunakan ID dari URL agar tidak Error 404
        const reportResult = await db.select().from(reports).where(and(eq(reports.id, reportID), eq(reports.employeeId, employee.id), eq(reports.status, "paid"))).limit(1);

        if (reportResult.length === 0) {
            return { success: false, error: "Laporan gaji tidak ditemukan"};
        }
        
        const reportBase = reportResult[0];

        // 2. Tarik angka detail gaji dari tabel 'payrollTransactions'
        // PENTING: Filter 'paid' dihapus sementara agar data pasti ketarik terlepas dari statusnya
        const transactionResult = await db.select()
            .from(payrollTransactions)
            .where(
                eq(payrollTransactions.employeeId, employee.id)
            ).limit(1);

        const transactionData = transactionResult.length > 0 ? transactionResult[0] : {};

        // --- RADAR DEBUGGING ---
        console.log("=== ISI DATA TRANSAKSI DARI DATABASE ===");
        console.log(transactionData);
        console.log("========================================");

        // 3. MERGE: Gabungkan struktur data report dengan angka dari transaksi
        const finalReportData = {
            ...reportBase,              // Masukkan data dasar (status, tanggal, dll)
            ...transactionData,         // Suntikkan angka gaji (basicSalary, rmSalary, allowance)
            id: reportBase.id,          // KUNCI: Tahan ID agar tetap pakai ID report, jangan tertimpa
            status: reportBase.status   // Tahan status asli report
        };
        
        return {
            success: true,
            data: {
                report: finalReportData, 
                employee: employee
            }
        }
    } catch (error) { 
        console.error("Gagal mengambil detail laporan gaji:", error);
        return { success: false, error: "Terjadi kesalahan saat mengambil detail laporan gaji." };
    }
}

export async function getMyPayslipsHistory() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false, error: "Sesi tidak aktif." };
    
    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    const employee = empData[0];
    if (!employee) return { success: false, error: "Data karyawan tidak ditemukan." };

    const history = await db.select()
      .from(reports)
      .where(
        and(
          eq(reports.employeeId, employee.id),
          eq(reports.status, "paid")
        )
      )
      .orderBy(desc(reports.createdAt));

    return { success: true, data: history };
  } catch (error) {
    console.error("Gagal menarik riwayat gaji:", error);
    return { success: false, error: "Terjadi kesalahan server." };
  }
}