"use server";

import { db } from "@/db";
import { reports, employees } from "@/db/schema";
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
        const reportResult = await db.select().from(reports).where(and(eq(reports.id, reportID), eq(reports.employeeId, employee.id), eq(reports.status, "paid "))).limit(1);

        if (reportResult.length === 0) {
            return { success: false, error: "Laporan gaji tidak ditemukan"};
        }
        return {
            success: true,
            data: {
                report: reportResult[0],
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