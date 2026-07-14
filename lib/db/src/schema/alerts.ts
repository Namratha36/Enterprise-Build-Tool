import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  type: text("type", {
    enum: [
      "high_risk_vendor",
      "approval_required",
      "deadline_approaching",
      "vendor_responded",
      "case_resolved",
      "itc_recovered",
    ],
  }).notNull(),
  severity: text("severity", {
    enum: ["info", "warning", "critical"],
  }).notNull(),
  message: text("message").notNull(),
  relatedCaseId: integer("related_case_id"),
  relatedVendorId: integer("related_vendor_id"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertAlertSchema = createInsertSchema(alertsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;
