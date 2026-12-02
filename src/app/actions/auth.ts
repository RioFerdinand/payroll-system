"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Client } from "ldapts";

// ============================================================================
// FUNGSI LDAP ZIMBRA / OPENLDAP (MENGGUNAKAN SERVICE ACCOUNT)
// ============================================================================
async function verifyWithZimbraLdap(username: string, password: string): Promise<{ isValid: boolean; displayName?: string }> {
  const host = process.env.LDAP_HOST2;
  const adminDn = process.env.LDAP_USERNAME2;
  const adminPass = process.env.LDAP_PASSWORD2;
  const searchBase = process.env.LDAP_USER_SEARCH_BASE2;

  if (!host || !adminDn || !adminPass || !searchBase || !username || !password) {
    return { isValid: false };
  }

  const ldapUrl = host.startsWith("ldap") ? host : `ldap://${host}:389`;
  const client = new Client({ url: ldapUrl, timeout: 5000 });

  try {
    // LANGKAH 1: Bind menggunakan Service Account / Admin LDAP kantor
    await client.bind(adminDn, adminPass);

    // LANGKAH 2: Cari DN (Distinguished Name) milik pegawai yang sedang mencoba login
    const filterTemplate = process.env.LDAP_USER_SEARCH_FILTER || "(uid={{username}})";
    const filter = filterTemplate.replace("{{username}}", username);
    
    const { searchEntries } = await client.search(searchBase, {
      scope: "sub",
      filter: filter,
      attributes: ["dn", "cn", "displayName", "uid"],
    });

    if (!searchEntries || searchEntries.length === 0) {
      await client.unbind();
      return { isValid: false }; 
    }

    const userEntry = searchEntries[0];
    const userDn = userEntry.rawDn ? userEntry.rawDn.toString() : userEntry.dn;
    const displayName = (userEntry.displayName as string) || (userEntry.cn as string) || username;

    await client.unbind();

    // LANGKAH 3: Verifikasi password pegawai dengan melakukan bind ulang menggunakan DN asli mereka
    const userClient = new Client({ url: ldapUrl, timeout: 5000 });
    await userClient.bind(userDn, password);
    await userClient.unbind();

    return { isValid: true, displayName };
  } catch (error) {
    console.log("⚠️ Gagal verifikasi LDAP Zimbra:", (error as Error).message);
    return { isValid: false };
  } finally {
    try {
      await client.unbind();
    } catch {}
  }
}

// ============================================================================
// FUNGSI UTAMA LOGIN (Hybrid: Cek LDAP Zimbra Kantor -> Fallback ke DB Lokal)
// ============================================================================
export async function loginUser(formData: FormData) {
  try {
    // Membaca dari input name="email", tapi bisa diisi Username LDAP atau Email
    const identifier = (formData.get("email") as string)?.trim();
    const password = formData.get("password") as string;

    if (!identifier || !password) {
      return { success: false, error: "Username/Email dan Password wajib diisi!" };
    }

    const cookieStore = await cookies();

    // ------------------------------------------------------------------------
    // TAHAP 1: CEK KE SERVER LDAP KANTOR (ZIMBRA)
    // ------------------------------------------------------------------------
    const ldapResult = await verifyWithZimbraLdap(identifier, password);

    if (ldapResult.isValid) {
      // PENENTUAN ROLE BERDASARKAN WHITELIST DI .ENV
      // Pisahkan daftar username admin dengan koma (contoh: "admin1,hrd_budi,keuangan")
      const adminWhitelist = (process.env.LDAP_ADMIN_USERS || "").split(",");
      
      // Jika username yang login ada di whitelist, jadikan "admin". Jika tidak, "user"
      const ldapRole = adminWhitelist.includes(identifier) ? "admin" : "user"; 
      
      const sessionId = `ldap-${identifier}`;
      const sessionName = ldapResult.displayName || identifier;

      cookieStore.set(
        "user_session",
        JSON.stringify({
          id: sessionId,
          role: ldapRole,
          name: sessionName,
        }),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          maxAge: 60 * 60 * 24,
          path: "/",
        }
      );

      return { success: true, role: ldapRole };
    }

    // ------------------------------------------------------------------------
    // TAHAP 2: FALLBACK KE DATABASE POSTGRESQL LOKAL (Untuk Akun Lokal/Email)
    // ------------------------------------------------------------------------
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, identifier));
    const user = existingUsers[0];

    if (!user) {
      return {
        success: false,
        error: "Akun tidak ditemukan di LDAP Kantor maupun Database Lokal!",
      };
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return { success: false, error: "Password salah!" };
    }

    cookieStore.set(
      "user_session",
      JSON.stringify({ id: user.id, role: user.role, name: user.name }),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24,
        path: "/",
      }
    );

    return { success: true, role: user.role };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "Terjadi kesalahan pada server" };
  }
}

export async function createInitialAdmin(
  name: string,
  email: string,
  pass: string,
  role: "admin" | "superadmin"
) {
  try {
    const hashedPassword = await bcrypt.hash(pass, 10);

    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
      role: role, 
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