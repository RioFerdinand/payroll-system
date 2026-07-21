"use server";

import { db } from "@/db";
import { employees } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { eq, and, not } from "drizzle-orm";

export async function createEmployees(formData: FormData) {
  try {
    const full_Name = formData.get("full_Name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const position = formData.get("position") as string;
    const status = formData.get("status") as string;
    const bank_name = formData.get("bank_name") as string;
    const bank_account_number = formData.get("bank_account_number") as string;
    const grade_id = formData.get("grade_id") as string;
    const existingBank = await db
      .select()
      .from(employees)
      .where(eq(employees.bank_account_number, bank_account_number));

      if (existingBank.length > 0) {
      return { success: false, error: "Nomor Rekening ini sudah terdaftar pada karyawan lain!" };
    }
    
    const join_date = formData.get("join_date") as string;

    await db.insert(employees).values({
      full_Name,
      email,
      phone,
      position,
      status,
      bank_name: bank_name,
      bank_account_number: bank_account_number,
      grade_id: grade_id,
      join_date: new Date(join_date),
    });

    revalidatePath("/employees");
    return { success: true };
  } catch (error) {
    console.error("Gagal menambah karyawan:", error);
    return { success: false, error: "Database error" };
  }
}

export async function deleteEmployee(id: string) {
  try {
    await db.delete(employees).where(eq(employees.id, id));
    revalidatePath("/employees");
    return { success: true };
  } catch (error) {
    console.error("Gagal menghapus:", error);
    return { success: false, error: "Gagal menghapus karyawan" };
  }
}

export async function updateEmployee(id: string, formData: FormData) {
  try {
    await db.update(employees).set({
      full_Name: formData.get("full_Name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      position: formData.get("position") as string,
      status: formData.get("status") as string,
      bank_name: formData.get("bank_name") as string,
      bank_account_number: formData.get("bank_account_number") as string,
      join_date: new Date(formData.get("join_date") as string),
    }).where(eq(employees.id, id));

    revalidatePath("/employees");
    return { success: true };
  } catch (error) {
    console.error("Gagal update:", error);
    return { success: false, error: "Gagal mengupdate karyawan" };
  }
}