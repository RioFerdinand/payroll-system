"use server";

import { db } from "@/db";
import { employees, attendances, salaries, reports, leaveRequests, salaryGrades, deductionComponents, gradeDeductions } from "@/db/schema";
import { eq, sql, and, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { desc } from "drizzle-orm";
import { users } from "@/db/schema";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";


{ /* users login integration */}
export async function syncEmployees() {
  try{
    const allEmployees = await db.select().from(employees);
    const existingUsers = await db.select().from(users);
    const existingEmails = existingUsers.map(u => u.email);
    let newAccountsCount = 0;
    
    const defaultPass = await(bcrypt.hash("password123", 10));
    for(const emp of allEmployees) {
      const email = emp.email;
      if (email && !existingEmails.includes(email)) {
        await db.insert(users).values({
          name: emp.full_Name,
          email: email,
          password: defaultPass,
          role: "user", 
        });
        newAccountsCount++;
      }
    }
  return {
    success : true,
    message : 'Sinkronisasi selesai! ' + newAccountsCount + ' akun baru dibuat.'
  };
  }catch(error){
    console.error("Gagal sinkronisasi:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat sinkronisasi."
    };
  }
}
{/* Run Payroll Menu */}

{/*Ngambil data karyawan dari database */}
export async function getPayrollData(month: string, year: string) {
  try {
    const monthIndex = new Date(`${month} 1, ${year}`).getMonth();
    const firstDay = new Date(parseInt(year), monthIndex, 1).toISOString().split('T')[0];
    const lastDay = new Date(parseInt(year), monthIndex + 1, 0).toISOString().split('T')[0];

    const results = await db.select({
      id: employees.id,
      name: employees.full_Name,
      gradeId: employees.grade_id,
      baseSalary: salaries.basicSalary,
      allowance: sql<number>`COALESCE(${salaries.allowanceTransport}, 0) + COALESCE(${salaries.allowanceMeal}, 0)`,
      // totalOvertimeHours: sql<number>`COALESCE(SUM(${attendances.overtime_work}), 0)::int`,
      salaryRM: salaries.salaryRM,
    })
    .from(employees)
    .leftJoin(salaries, eq(employees.id, salaries.employeeId))
    .leftJoin(attendances, 
      and(
        eq(employees.id, attendances.employee_id),
        gte(attendances.date, firstDay),
        lte(attendances.date, lastDay)
      )
    ) 
    .groupBy(employees.id, salaries.id);

    const existingReports = await db.select({ employeeId: reports.employeeId, status: reports.status }).from(reports).where(and(eq(reports.periodMonth, month), eq(reports.periodYear, year)));  
    const paidEmployeeIds = existingReports.filter(r => r.status === "paid").map(r => r.employeeId); 

    await db.delete(reports).where(and(eq(reports.periodMonth, month), eq(reports.periodYear, year), eq(reports.status, "pending")));

    const allGrades = await db.select().from(salaryGrades);
    const allDeductions = await db.select().from(deductionComponents);
    const allGradeDeductions = await db.select().from(gradeDeductions);

    const payrollList = results.map(emp => {
      const employeeGrade = allGrades.find(g => g.id === emp?.gradeId);
      const gradeBaseSalary = employeeGrade 
        ? Number(employeeGrade.baseSalary || employeeGrade.basicSalary || employeeGrade.base_salary || 0) 
        : 0;
      const baseSalary = gradeBaseSalary > 0 ? gradeBaseSalary : Number(emp.baseSalary || 0);
      const allowance = Number(emp.allowance || 0);
      const RM = Number(emp.salaryRM || 0);
      const gross = baseSalary + allowance + RM;
      
      let totalDeduction = 0;
      const deductionDetails: { name: string; amount: number }[] = [];
      if (employeeGrade) {
        const activeDeductionLinks = allGradeDeductions.filter(gd => gd.gradeId === employeeGrade.id);
        
        activeDeductionLinks.forEach(link => {
          const deductionDef = allDeductions.find(d => d.id === link.deductionId);
          if (deductionDef) {
            const typeStr = deductionDef.type?.toLowerCase() || "";
            let amount = 0;
            if (typeStr.includes("percent")) {
              amount = gross * (Number(deductionDef.value) / 100);
            } else {
              amount = Number(deductionDef.value);
            }

            totalDeduction += amount;
            deductionDetails.push({ name: deductionDef.name, amount: amount });
          }
        });
      }
      const net = gross - totalDeduction - RM; 
      const isPaid = paidEmployeeIds.includes(emp.id);

      return {
        id: emp.id,
        name: emp.name,
        base: baseSalary,
        allowance: allowance,
        gross: gross,
        salaryRM: RM,
        totalDeduction: totalDeduction,
        deductionDetails: deductionDetails,
        net: net,
        status: isPaid ? "paid" : "pending"
      };
    });

    const pendingReportsData = payrollList
      .filter(emp => emp.status === "pending")
      .map((emp, index) => {
        const monthPrefix = month.substring(0, 3).toUpperCase();
        const sequence = String(Date.now()).slice(-4) + index; // Bikin ID unik
        return {
          transactionId: `TRX-${monthPrefix}${year}-${sequence}`,
          employeeId: emp.id,
          periodMonth: month,
          periodYear: year,
          basicSalary: emp.base.toString(),
          rmSalary: emp.salaryRM.toString(),
          allowance: emp.allowance.toString(),
          deductionsList: emp.deductionDetails,
          grossSalary: emp.gross.toString(),
          totalDeduction: emp.totalDeduction.toString(),
          netSalary: emp.net.toString(),
          status: "pending",
        };
      });

    if (pendingReportsData.length > 0) {
      await db.insert(reports).values(pendingReportsData);
    }

    return { success: true, data: payrollList };  
  } catch (error) {
    console.error("Payroll Error:", error);
    return { success: false, error: "Gagal menarik data payroll" };
  }
}

{/* Disbursement Button*/}
export async function processDisbursement(month: string, year: string) {
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500)); 

    await db.update(reports)
      .set({ status: "paid" })
      .where(
        and(
          eq(reports.periodMonth, month),
          eq(reports.periodYear, year),
          eq(reports.status, "pending")
        )
      );

    return { success: true };
  } catch (error) {
    console.error("Gagal memproses disbursement:", error);
    return { success: false };
  }
}

{/* Menu Reports */}
export async function getReportsData() {
  try {
    const results = await db.select({
      id: reports.id,
      transactionId: reports.transactionId,
      employeeName: employees.full_Name,
      periodMonth: reports.periodMonth,
      periodYear: reports.periodYear,
      grossSalary: reports.grossSalary,
      totalDeduction: reports.totalDeduction,
      netSalary: reports.netSalary,
      status: reports.status,
    })
    .from(reports)
    .leftJoin(employees, eq(reports.employeeId, employees.id))
    .orderBy(desc(reports.createdAt));

    return { success: true, data: results };
  } catch (error) {
    console.error("Gagal menarik data reports:", error);
    return { success: false, data: [] };
  }
}

export async function getDashboardStats() {
  try {
    const deptStats = await db.select({
      department: employees.position,
      count: sql<number>`count(${employees.id})::int`
    })
    .from(employees)
    .groupBy(employees.position);
    
    const totalEmployees = deptStats.reduce((acc, curr) => acc + curr.count, 0);
    const salaryStats = await db.select({
      transactions: sql<number>`count(${reports.id})::int`,
      totalAmount: sql<number>`sum(${reports.netSalary})::float`,
    })
    .from(reports)
    .where(eq(reports.status, 'paid'));

    const paidData = salaryStats[0] || { transactions: 0, totalAmount: 0 };
    const avgSalary = paidData.transactions > 0 ? paidData.totalAmount / paidData.transactions : 0;
    const overtimeStats = await db.select({
      records: sql<number>`count(${attendances.id})::int`,
      totalHours: sql<number>`sum(${attendances.overtime_work})::float`,
    })
    .from(attendances)
    .where(sql`${attendances.overtime_work} > 0`);

    const otData = overtimeStats[0] || { records: 0, totalHours: 0 };
    const avgOvertime = otData.records > 0 ? otData.totalHours / otData.records : 0;

    const pendingDetails = await db.select({
      name: employees.full_Name,
      amount: reports.netSalary
    })
    .from(reports)
    .leftJoin(employees, eq(reports.employeeId, employees.id))
    .where(eq(reports.status, 'pending'));

    const dbChartData = await db.select({
      month: reports.periodMonth,
      year: reports.periodYear,
      // Karena netSalary disave sebagai string, kita harus CAST (ubah) ke NUMERIC untuk dijumlahkan
      totalAmount: sql<number>`COALESCE(SUM(CAST(${reports.netSalary} AS NUMERIC)), 0)::float`, 
    })
    .from(reports)
    .where(eq(reports.status, 'paid'))
    .groupBy(reports.periodMonth, reports.periodYear);

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const chartData = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStr = monthNames[d.getMonth()];
      const yearStr = d.getFullYear().toString();

      const found = dbChartData.find(r => r.month === monthStr && r.year === yearStr);
      
      chartData.push({
        name: monthStr.substring(0, 3),
        fullMonth: monthStr,
        total: found ? found.totalAmount : 0 
      });
    }

    return {
      success: true,
      data: {
        employees: { total: totalEmployees, departments: deptStats },
        paid: { transactions: paidData.transactions, total: paidData.totalAmount, average: avgSalary },
        overtime: { records: otData.records, totalHours: otData.totalHours, average: avgOvertime },
        pending: {
          count: pendingDetails.length,
          list: pendingDetails
        },
        chartData: chartData
      }
    };
  } catch (error) {
    console.error("Gagal menarik data dashboard:", error);
    return { success: false, data: null };
  }
}

export async function getEmployeesDashboardStats() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    
    if (!sessionCookie) return { success: false, error: "no session activated"};
    
    const session = JSON.parse(sessionCookie.value);

    const empData = await db.select()
      .from(employees)
      .where(eq(employees.full_Name, session.name))
      .limit(1);
      
    const employee = empData[0];

    if(!employee) return { success: false, error: "employee not found"};
    
    let presentDays = 0;
    let totalRecords = 0;

    try {
      const myAttendance = await db.select()
        .from(attendances)
        .where(eq(attendances.employee_id, employee.id));
      
      totalRecords = myAttendance.length;
      presentDays = myAttendance.filter(a => a.status === 'Present').length;
    } catch (e) {
      console.error("Error fetching attendance data:", e);
    }
    
    const leaveRequests = 0;
    const pendingLeaves = 0;
    
    return {
      success: true,
      data: {
        fullName: employee.full_Name,
        firstName: employee.full_Name.split(" ")[0], 
        employee_id: `EMP-${employee.id.substring(0, 4).toUpperCase()}`, 
        stats: {
          presentDays,
          records: totalRecords,
          leaveRequests,
          pendingLeaves
        }
      }
    };
  } catch (error) {
    console.error("Gagal", error);
    return {success: false, error: "Gagal dari server catch block"};
  }
}

// 1. FUNGSI CLOCK IN
export async function submitClockIn() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false, error: "Sesi tidak ditemukan" };
    
    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    const employee = empData[0];
    if (!employee) return { success: false, error: "Data karyawan tidak ditemukan" };

    const now = new Date();
    const dateString = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    const existingData = await db.select()
      .from(attendances)
      .where(
        and(
          eq(attendances.employee_id, employee.id),
          eq(attendances.date, dateString)
        )
      ).limit(1);

    if (existingData.length > 0) {
      return { success: false, error: "Anda sudah melakukan Clock In hari ini!" };
    }

    await db.insert(attendances).values({
      employee_id: employee.id,
      date: dateString,
      clock_in: now,
      status: "Present"
    });

    revalidatePath('/dashAdmin/attendance');
    revalidatePath('/dashEmployee/absence');

    return { 
      success: true, 
      clockInTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) 
    };
  } catch (error) {
    console.error("Gagal Clock In:", error);
    return { success: false, error: "Terjadi kesalahan server" };
  }
}

// 2. FUNGSI CLOCK OUT
export async function submitClockOut() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false, error: "Sesi tidak ditemukan" };
    
    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    const employee = empData[0];
    if (!employee) return { success: false, error: "Data karyawan tidak ditemukan" };

    const now = new Date();
    const dateString = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    await db.update(attendances)
      .set({ 
        clock_out: now, 
        status: "Finished" 
      })
      .where(
        and(
          eq(attendances.employee_id, employee.id),
          eq(attendances.date, dateString)
        )
      );

    revalidatePath('/dashAdmin/attendance');
    revalidatePath('/dashEmployee/absence');

    return { 
      success: true, 
      clockOutTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) 
    };
  } catch (error) {
    console.error("Gagal Clock Out:", error);
    return { success: false, error: "Terjadi kesalahan server" };
  }
}

// 1. Fungsi Cek Absen Hari Ini
export async function checkTodayAttendance() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false };
    
    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    const employee = empData[0];
    if (!employee) return { success: false };

    const today = new Date().toISOString().split('T')[0];
    const attData = await db.select()
      .from(attendances)
      .where(
        and(
          eq(attendances.employee_id, employee.id),
          eq(attendances.date, today)
        )
      ).limit(1);

    if (attData.length > 0) {
      return { success: true, data: attData[0] };
    }
    return { success: true, data: null };
  } catch (error) {
    return { success: false };
  }
}

export async function getMyLeaveRequests() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false };
    
    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    if (!empData[0]) return { success: false };

    const myLeaves = await db.select()
      .from(leaveRequests)
      .where(eq(leaveRequests.employee_id, empData[0].id));
      // .orderBy(leaveRequests.createdAt);

    return { success: true, data: myLeaves };
  } catch (error) {
    return { success: false };
  }
} 
