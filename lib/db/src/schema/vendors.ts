import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vendorsTable = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  gstin: text("gstin").notNull(),
  riskScore: integer("risk_score").notNull(),
  complianceScore: integer("compliance_score").notNull(),
  historicalBehavior: text("historical_behavior").notNull(),
  recoveryProbability: integer("recovery_probability").notNull(),
  avgResponseTimeDays: doublePrecision("avg_response_time_days").notNull(),
  status: text("status", {
    enum: ["compliant", "at_risk", "high_risk"],
  }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertVendorSchema = createInsertSchema(vendorsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendorsTable.$inferSelect;
