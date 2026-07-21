"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export async function loginUser(formData: FormData) {
  try {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const existingUsers = await db.select().from(users).where(eq(users.email, email));
    const user = existingUsers[0];
    if (!user) {
      return { success: false, error: "Email tidak ditemukan!" };
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return { success: false, error: "Password salah!" };
    }
    const cookieStore = await cookies();
    cookieStore.set("user_session", JSON.stringify({ id: user.id, role: user.role, name: user.name }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return { success: true, role: user.role };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "Terjadi kesalahan pada server" };
  }
}

export async function createInitialAdmin(name: string, email: string, pass: string, role: "admin" | "superadmin") {
  try {
    const hashedPassword = await bcrypt.hash(pass, 10);

    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
      role: "user",
    });
    
    return { success: true };
  } catch (error) {
    console.error("Error creating admin:", error);
    return { success: false };
  }
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.delete("user_session");
  redirect("/login");
}