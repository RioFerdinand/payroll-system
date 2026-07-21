"use server";

import { db } from "@/db";
import { leaveRequests } from "@/db/schema"; 
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { employees } from "@/db/schema";
import { cookies } from "next/headers";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function updateLeaveStatus(leaveId: string, status: "approved" | "rejected") {
  try {
    await db.update(leaveRequests)
      .set({ status: status })
      .where(eq(leaveRequests.id, leaveId));

    revalidatePath("/attendance");
    return { success: true };
  } catch (error) {
    console.error("Gagal update status cuti:", error);
    return { success: false };
  }
}

export async function createLeaveRequest(formData: FormData) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("user_session");
    if (!sessionCookie) return { success: false, error: "Sesi telah habis." };

    const session = JSON.parse(sessionCookie.value);
    const empData = await db.select().from(employees).where(eq(employees.full_Name, session.name)).limit(1);
    const employee = empData[0];
    if (!employee) return { success: false, error: "Data karyawan tidak ditemukan." };

    const type = formData.get("type") as string;
    const startDate = formData.get("startDate") as string; 
    const endDate = formData.get("endDate") as string;     
    const reason = formData.get("reason") as string;

    // --- MULAI LOGIK UPLOAD FILE FISIK ---
    const file = formData.get("attachment") as File;
    let attachmentUrl = null;

    if (file && file.size > 0) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      try {
        await mkdir(uploadDir, { recursive: true });
      } catch (err) {
      }
      const uniqueFilename = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
      const filePath = path.join(uploadDir, uniqueFilename);
      await writeFile(filePath, buffer);
      attachmentUrl = `/uploads/${uniqueFilename}`;
    }

    await db.insert(leaveRequests).values({
      employee_id: employee.id,
      type: type,
      startDate: startDate, 
      endDate: endDate,
      reason: reason,
      status: "pending",
      attachmentUrl: attachmentUrl,
    });

    revalidatePath("/dashAdmin/attendance");
    revalidatePath("/dashEmployee/leaveRequest"); 

    return { success: true };
  } catch (error) {
    console.error("Gagal membuat request cuti:", error); 
    return { success: false, error: "Terjadi kesalahan pada server." };
  }
}