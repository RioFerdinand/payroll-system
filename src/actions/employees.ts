"use server";

import { db } from "@/db";
import { employees } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function getEmployees() {
  try {
    const data = await db.select().from(employees).orderBy(desc(employees.createdAt));
    
    return { 
      success: true, 
      data 
    };
  } catch (error) {
    console.error("Gagal mengambil data karyawan:", error);
    return { 
      success: false, 
      error: "Gagal memuat data dari database" 
    };
  }
}