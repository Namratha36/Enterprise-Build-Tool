import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  date,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { vendorsTable } from "./vendors";
import { invoicesTable } from "./invoices";

export const complianceCasesTable = pgTable("compliance_cases", {
  id: serial("id").primaryKey(),
  caseNumber: text("case_number").notNull().unique(),
  vendorId: integer("vendor_id")
    .notNull()
    .references(() => vendorsTable.id),
  invoiceId: integer("invoice_id").references(() => invoicesTable.id),
  itcAmount: doublePrecision("itc_amount").notNull(),
  priority: text("priority", {
    enum: ["low", "medium", "high", "critical"],
  }).notNull(),
  status: text("status", {
    enum: [
      "queued",
      "planning",
      "executing",
      "waiting",
      "escalated",
      "resolved",
    ],
  }).notNull(),
  recoveryPlan: text("recovery_plan").notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  owner: text("owner").notNull(),
  confidenceScore: integer("confidence_score").notNull(),
  businessImpact: text("business_impact").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const insertComplianceCaseSchema = createInsertSchema(
  complianceCasesTable,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertComplianceCase = z.infer<typeof insertComplianceCaseSchema>;
export type ComplianceCase = typeof complianceCasesTable.$inferSelect;
