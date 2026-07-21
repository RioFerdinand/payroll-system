"use server";

import { db } from "@/db";
import { attendances } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function clockIn(employeeId: string) {
  try {
    const today = new Date().toISOString().split('T')[0];

    await db.insert(attendances).values({
      employee_id: employeeId,
      date: today,
      clock_in: new Date(),
      status: "present",
    });

    revalidatePath("/attendance");
    return { success: true };
  } catch (error) {
    console.error("Gagal Clock In:", error);
    return { success: false };
  }
}

export async function clockOut(employeeId: string) {
  try {
    const today = new Date().toISOString().split('T')[0];

    const endOfShift = new Date();
    endOfShift.setHours(16, 0, 0, 0);

    let overtime_work = 0;
    const now = new Date();

    if (now > endOfShift) {
      const diffInMilliseconds = now.getTime() - endOfShift.getTime();
      
      overtime_work = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
    }

    await db.update(attendances)
      .set({ 
        clock_out: now, 
        overtime_work: overtime_work 
      })
      .where(
        and(
          eq(attendances.employee_id, employeeId),
          eq(attendances.date, today)
        )
      );

    revalidatePath("/attendance");
    return { success: true };
  } catch (error) {
    console.error("Gagal Clock Out:", error);
    return { success: false };
  }
}