CREATE TABLE "employees" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"bank_account_number" varchar(50) NOT NULL,
	"bank_name" varchar(100) NOT NULL,
	"position" varchar(100) NOT NULL,
	"status" varchar(50) NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "payroll_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"employee_id" uuid,
	"period" varchar(20) NOT NULL,
	"total_gross" numeric(15, 2) NOT NULL,
	"total_deduction" numeric(15, 2) NOT NULL,
	"net_salary" numeric(15, 2) NOT NULL,
	"payment_status" varchar(20) DEFAULT 'pending'
);
--> statement-breakpoint
ALTER TABLE "payroll_transactions" ADD CONSTRAINT "payroll_transactions_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;