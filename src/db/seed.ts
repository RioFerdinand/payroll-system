import * as dotenv from "dotenv";
dotenv.config();
import { db } from "./index";
import { users } from "@/db/schema"; // Pastikan path ini benar
import { employees, salaries, payrollTransactions } from "./schema";
import bcrypt from "bcryptjs";

async function seedUsers() {
  console.log("Memulai proses seeding user... 🔐");

  // const hashedAdminPass = await bcrypt.hash("admin123", 10);
  const hashedUserPass = await bcrypt.hash("password", 10);
  const hashedSuperPass = await bcrypt.hash("superadmin123", 10);

  try {
    console.log("Menambahkan akun Admin & Superadmin...");
    await db.delete(users);
    
    await db.insert(users).values([
      // {
      //   name: "Staf HR Admin",
      //   email: "admin@payroll.com",
      //   password: hashedAdminPass,
      //   role: "admin",
      // },
      {
        name: "Superadmin",
        email: "superadmin@payroll.com",
        password: hashedSuperPass,
        role: "superadmin",
      },
      {
        name: "Itou Miku",
        email: "mikumi198@gmail.com",
        password: hashedUserPass,
        role: "user",
      }
    ]);

    console.log("Seeding user berhasil! ✅");

  } catch (error) {
    console.error("Gagal seeding user (mungkin email sudah terdaftar):", error);
  }
}

// 2. FUNGSI UTAMA (Menjalankan semuanya secara berurutan)
async function main() {
  try {
    // Jalankan seeding user PERTAMA
    await seedUsers();

    console.log("Memulai proses seeding manual karyawan... 🚀");

    const dataKaryawan = [
      {
        full_Name: "Emiya Shirou",
        email: "shirou32@gmail.com",
        phone: "08123456789",
        bank_account_number: "1234567890",
        bank_name: "BCA",
        position: "Frontend Developer",
        status: "permanent",
        join_date: new Date("2024-01-10"),
      },
      {
        full_Name: "Tohsaka Rin",
        email: "rinnou@gmail.com",
        phone: "08129876543",
        bank_account_number: "0987654321",
        bank_name: "Mandiri",
        position: "DevOps Engineer",
        status: "permanent",
        join_date: new Date("2025-05-15"),
      },
      {
        full_Name: "Emiya Gudako",
        email: "gudakomiya@gmail.com",
        phone: "08125566778",
        bank_account_number: "5566778899",
        bank_name: "BNI",
        position: "UI/UX Designer",
        status: "permanent",
        join_date: new Date("2026-02-01"),
      }
    ];

    console.log("1. Memproses data karyawan dan gaji....");
    
    const employeeIds: string[] = [];

    for (const data of dataKaryawan) {
      const [insertedEmployee] = await db.insert(employees).values(data).returning();
      employeeIds.push(insertedEmployee.id);

      await db.insert(salaries).values({
        employeeId: insertedEmployee.id,
        basicSalary: "9000000.00",
        allowanceTransport: "1000000.00",
        allowanceMeal: "500000.00",
        salaryRM: "6000000.00",
      });
    }

    console.log("2. Memproses data payroll (transaksi).... ");
    
    await db.insert(payrollTransactions).values([
      { 
        employeeId: employeeIds[0],
        period: "Februari 2026", 
        totalGross: "18000000", 
        totalDeduction: "575000",
        netSalary: "17425000", 
        paymentStatus: "paid"
      },
      { 
        employeeId: employeeIds[1],
        period: "Februari 2026", 
        totalGross: "18000000",
        totalDeduction: "544000", 
        netSalary: "17215000", 
        paymentStatus: "paid" 
      },
      { 
        employeeId: employeeIds[2],
        period: "Februari 2026", 
        totalGross: "16500000",
        totalDeduction: "515000",
        netSalary: "17450000", 
        paymentStatus: "paid"
      }
    ]);

    console.log("Seeding manual berhasil! Dashboard siap ditampilkan. ✅");
    
    // Matikan script HANYA setelah KEDUA proses di atas selesai
    process.exit(0);

  } catch (error) {
    console.error("Terjadi error saat menjalankan main:", error);
    process.exit(1);
  }
}

// 3. EKSEKUSI
main();