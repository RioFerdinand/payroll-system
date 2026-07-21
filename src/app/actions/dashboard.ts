"use server";

import { db } from "@/db";
import { employees, payrollTransactions, attendances } from "@/db/schema";
import { count, sum, eq, gt, desc, sql } from "drizzle-orm";

export async function getDashboardData() {
  try {
    // 1. Total Karyawan (Gunakan format count() tanpa field jika ingin hitung semua baris)
    const totalEmpResult = await db
      .select({ value: count() })
      .from(employees);
    
    // 2. Total Gaji Terbayar
    const totalPaidResult = await db
      .select({ value: sum(payrollTransactions.netSalary) })
      .from(payrollTransactions)
      .where(eq(payrollTransactions.paymentStatus, "paid"));

    // 3. Karyawan Lembur (Gunakan sql.raw atau format sql template yang benar)
    const overtimeEmpResult = await db
      .select({ 
        value: sql<number>`count(distinct ${attendances.employee_id})` 
      })
      .from(attendances) 
      .where(gt(attendances.overtime_work, 0));

    // 4. Payroll Pending
    const pendingPayrollResult = await db
      .select({ value: count() })
      .from(payrollTransactions)
      .where(eq(payrollTransactions.paymentStatus, "pending"));

    // 5. Transaksi Terakhir
    const recentTransactions = await db
      .select({
        id: payrollTransactions.id,
        employeeName: employees.full_Name,
        amount: payrollTransactions.netSalary,
        status: payrollTransactions.paymentStatus,
        period: payrollTransactions.period,
      })
      .from(payrollTransactions)
      .innerJoin(employees, eq(payrollTransactions.employeeId, employees.id))
      .orderBy(desc(payrollTransactions.id))
      .limit(5);

    // 6. Karyawan Baru
    const newEmployees = await db
      .select()
      .from(employees)
      .orderBy(desc(employees.createdAt))
      .limit(5);

    return {
      success: true,
      stats: {
        totalEmployees: Number(totalEmpResult[0]?.value) || 0,
        totalPaidSalary: totalPaidResult[0]?.value || "0",
        overtimeEmployees: Number(overtimeEmpResult[0]?.value) || 0,
        pendingPayroll: Number(pendingPayrollResult[0]?.value) || 0,
      },
      recentTransactions,
      newEmployees,
    };
  } catch (err) {
    console.error("Dashboard Error Detail:", err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : "Database connection failed" 
    };
  }
}