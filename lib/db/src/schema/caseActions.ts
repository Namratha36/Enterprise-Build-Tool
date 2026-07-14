import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { complianceCasesTable } from "./complianceCases";

export const caseActionsTable = pgTable("case_actions", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id")
    .notNull()
    .references(() => complianceCasesTable.id),
  type: text("type", {
    enum: [
      "draft_email",
      "schedule_reminder",
      "generate_audit_report",
      "request_approval",
      "escalate_vendor",
      "track_progress",
    ],
  }).notNull(),
  status: text("status", {
    enum: ["pending", "in_progress", "completed"],
  })
    .notNull()
    .default("pending"),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCaseActionSchema = createInsertSchema(
  caseActionsTable,
).omit({ id: true, createdAt: true });
export type InsertCaseAction = z.infer<typeof insertCaseActionSchema>;
export type CaseAction = typeof caseActionsTable.$inferSelect;
