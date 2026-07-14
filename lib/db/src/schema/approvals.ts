import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { caseActionsTable } from "./caseActions";
import { complianceCasesTable } from "./complianceCases";

export const approvalsTable = pgTable("approvals", {
  id: serial("id").primaryKey(),
  actionId: integer("action_id")
    .notNull()
    .references(() => caseActionsTable.id),
  caseId: integer("case_id")
    .notNull()
    .references(() => complianceCasesTable.id),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  aiReasoning: text("ai_reasoning").notNull(),
  status: text("status", {
    enum: ["pending", "approved", "rejected", "modified"],
  })
    .notNull()
    .default("pending"),
  requestedAt: timestamp("requested_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  notes: text("notes"),
});

export const insertApprovalSchema = createInsertSchema(approvalsTable).omit({
  id: true,
  requestedAt: true,
});
export type InsertApproval = z.infer<typeof insertApprovalSchema>;
export type Approval = typeof approvalsTable.$inferSelect;
