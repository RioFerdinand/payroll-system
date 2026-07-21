import { pgTable, uuid, varchar, timestamp, decimal, integer, time, text, date, real, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: text("password").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { enum: ["user", "superadmin"] }).default("user").notNull(), 
  createdAt: timestamp("created_at").defaultNow(),
});

export const employees = pgTable("employees", {
  id: uuid("id").primaryKey().defaultRandom(),
  full_Name: varchar("full_Name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  bank_account_number: varchar("bank_account_number", { length: 50 }).notNull(),
  bank_name: varchar("bank_name", { length: 100 }).notNull(),
  position: varchar("position", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  join_date: timestamp("join_date").notNull(), 
  grade_id: uuid("grade_id").references(() => salaryGrades.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payrollTransactions = pgTable("payroll_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  employeeId: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }),
  period: varchar("period", { length: 20 }).notNull(),
  basicSalary: decimal("basic_salary", { precision: 15, scale: 2 }).default("0"),
  rmSalary: decimal("rm_salary", { precision: 15, scale: 2 }).default("0"),
  allowance: decimal("allowance_transport", { precision: 15, scale: 2 }).default("0"),
  overtimePay: decimal("overtime_pay", { precision: 15, scale: 2 }).default("0"),
  deductionList: jsonb("deduction_list").$type<{name:string, amount: number}[]>().default([]),
  totalGross: decimal("total_gross", { precision: 15, scale: 2 }).notNull(),
  totalDeduction: decimal("total_deduction", { precision: 15, scale: 2 }).notNull(),
  netSalary: decimal("net_salary", { precision: 15, scale: 2 }).notNull(),
  paymentStatus: varchar("payment_status", { length: 20 }).default("pending"),
});

export const salaries = pgTable("salaries", {
  id: uuid("id").primaryKey().defaultRandom(),
  employeeId: uuid("employee_id")
    .references(() => employees.id, { onDelete: "cascade" })
    .notNull(),
  basicSalary: decimal("basic_salary", { precision: 15, scale: 2 }).notNull(),
  allowanceTransport: decimal("allowance_transport", { precision: 15, scale: 2 }).notNull(),
  allowanceMeal: decimal("allowance_meal", { precision: 15, scale: 2 }).notNull(),
  salaryRM: decimal("salary_rm", { precision: 15, scale: 2 }).notNull(),
});

// export const globalSalarySettings = pgTable("global_salary_settings", {
//   id
// )

export const attendances = pgTable("attendance", {
  id: uuid("id").primaryKey().defaultRandom(),
  employee_id: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }),
  date: date("date").notNull(), 
  clock_in: timestamp("clock_in"),
  clock_out: timestamp("clock_out"), 
  status: varchar("status", { length: 50 }).default("present"),
  overtime_work: integer("overtime_work").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});
  
export const leaveRequests = pgTable("leave_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  employee_id: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(), // Annual Leave, Sick Leave, Personal Leave
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  reason: text("reason").notNull(),
  status: varchar("status", { length: 50 }).default("pending"), // pending, approved, rejected
  attachmentUrl: text("attachment_url"), 
  createdAt: timestamp("created_at").defaultNow(),
  
});

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  transactionId: varchar("transaction_id", { length: 255 }).notNull(),
  employeeId: uuid("employee_id").references(() => employees.id, { onDelete: "cascade" }),
  periodMonth: varchar("period_month", { length: 20 }).notNull(),
  periodYear: varchar("period_year", { length: 4 }).notNull(),
  grossSalary: decimal("gross_salary", { precision: 15, scale: 2 }).notNull(),
  totalDeduction: decimal("total_deduction", { precision: 15, scale: 2 }).notNull(),
  netSalary: decimal("net_salary", { precision: 15, scale: 2 }).notNull(),
  status: varchar("status", { length: 20 }).default("paid").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const salaryGrades = pgTable("salary_grades", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull(),
  basicSalary: decimal("basic_salary", { precision: 15, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const deductionComponents = pgTable("deduction_components", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  value: real("value").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});


// Relasi untuk memudahkan query 'join'
export const employeeRelations = relations(employees, ({ many }) => ({
  transactions: many(payrollTransactions),
  salaries: many(salaries),
}));

export const transactionRelations = relations(payrollTransactions, ({ one }) => ({
  employee: one(employees, { fields: [payrollTransactions.employeeId], references: [employees.id] }),
}));

// Relasi tambahan
export const salaryRelations = relations(salaries, ({ one }) => ({
  employee: one(employees, { fields: [salaries.employeeId], references: [employees.id] }),
}));

export const attendanceRelations = relations(attendances, ({ one }) => ({
  employee: one(employees, { fields: [attendances.employee_id], references: [employees.id] }),
}));

export const gradeDeductions = pgTable("grade_deductions", {
  id: uuid("id").primaryKey().defaultRandom(),
  gradeId: uuid("grade_id").references(() => salaryGrades.id, { onDelete: "cascade" }).notNull(),
  deductionId: uuid("deduction_id").references(() => deductionComponents.id, { onDelete: "cascade" }).notNull(),
});