"use server";
import { salaryGrades, deductionComponents, gradeDeductions } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { eq } from "drizzle-orm";
import { salaries } from "@/db/schema";
import { employees } from "@/db/schema";

export async function getSalarySettings() {
  try {
    const grades = await db.select().from(salaryGrades);
    const deductions = await db.select().from(deductionComponents);
    const links = await db.select().from(gradeDeductions);

    const formattedGrades = grades.map(g => {
      const appliedDeductions = links
        .filter(l => l.gradeId === g.id)
        .map(l => deductions.find(d => d.id === l.deductionId)?.name)
        .filter(Boolean);
      
      return { ...g, deductions: appliedDeductions };
    });

    return { success: true, grades: formattedGrades, deductions };
  } catch (error) {
    console.error("Gagal mengambil pengaturan gaji:", error);
    return { success: false, error: "Terjadi kesalahan server" };
  }
}

export async function createDeductionComponent(formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const value = Number(formData.get("value"));

    await db.insert(deductionComponents).values({
      name,
      type,
      value
    });

    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Gagal menyimpan komponen potongan" };
  }
}

export async function createSalaryGrade(data: { name: string, basicSalary: number, deductionIds: string[] }) {
  try {
    // A. Insert Grade baru dan minta database mengembalikan ID barunya
    const newGrade = await db.insert(salaryGrades).values({
      name: data.name,
      basicSalary: data.basicSalary.toString(),
    }).returning({ id: salaryGrades.id });

    const gradeId = newGrade[0].id;

    if (data.deductionIds.length > 0) {
      const relationData = data.deductionIds.map(dId => ({
        gradeId: gradeId,
        deductionId: dId
      }));
      await db.insert(gradeDeductions).values(relationData);
    }

    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    console.error("Gagal menyimpan grade:", error);
    return { success: false, error: "Gagal menyimpan Salary Grade" };
  }
}

export async function updateDeductionComponent(id: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const value = Number(formData.get("value"));

    await db.update(deductionComponents)
      .set({ name, type, value })
      .where(eq(deductionComponents.id, id));

    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Gagal memperbarui potongan" };
  }
}

export async function deleteDeductionComponent(id: string) {
  try {
    await db.delete(deductionComponents).where(eq(deductionComponents.id, id));
    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Gagal menghapus potongan. Pastikan komponen ini tidak sedang dipakai oleh Grade manapun." };
  }
}

export async function updateSalaryGrade(id: string, data: { name: string, basicSalary: number, deductionIds: string[] }) {
  try {
    // A. Update data utama Grade
    await db.update(salaryGrades)
      .set({ name: data.name, basicSalary: String(data.basicSalary) })
      .where(eq(salaryGrades.id, id));

    await db.delete(gradeDeductions).where(eq(gradeDeductions.gradeId, id));

    if (data.deductionIds.length > 0) {
      const relationData = data.deductionIds.map(dId => ({ gradeId: id, deductionId: dId }));
      await db.insert(gradeDeductions).values(relationData);
    }

    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Gagal memperbarui grade" };
  }
}

export async function deleteSalaryGrade(id: string) {
  try {
    await db.delete(salaryGrades).where(eq(salaryGrades.id, id));
    revalidatePath("/dashAdmin/salary-grades");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Gagal menghapus grade" };
  }
}

export async function globalSalarySettings(rmSalary: number, allowanceTransport: number) {
  try {
    const allEmployees = await db.select({ id: employees.id }).from(employees);
    const existingSalaries = await db.select({ employeeId: salaries.employeeId }).from(salaries);
    const existingEmployeeIds = existingSalaries.map(s => s.employeeId);
    const newSalariesToInsert = allEmployees
      .filter(emp => !existingEmployeeIds.includes(emp.id))
      .map(emp => ({
        employeeId: emp.id,
        basicSalary: "0", 
        salaryRM: rmSalary.toString(),
        allowanceTransport: allowanceTransport.toString(),
        allowanceMeal: "0"
      }));
    if (newSalariesToInsert.length > 0) {
      await db.insert(salaries).values(newSalariesToInsert);
    }
    if (existingEmployeeIds.length > 0) {
      await db.update(salaries).set({
        salaryRM: rmSalary.toString(),
        allowanceTransport: allowanceTransport.toString(), 
        allowanceMeal: "0", 
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Gagal memperbarui pengaturan gaji:", error);
    return { success: false, error: "Gagal memperbarui pengaturan gaji global" };
  }
}