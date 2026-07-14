import {
  pgTable,
  serial,
  text,
  integer,
  doublePrecision,
  boolean,
  date,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { vendorsTable } from "./vendors";

export const invoicesTable = pgTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull(),
  vendorId: integer("vendor_id")
    .notNull()
    .references(() => vendorsTable.id),
  source: text("source", { enum: ["gstr1", "gstr2b", "gstr3b"] }).notNull(),
  invoiceDate: date("invoice_date", { mode: "string" }).notNull(),
  taxableValue: doublePrecision("taxable_value").notNull(),
  gstAmount: doublePrecision("gst_amount").notNull(),
  itcAmount: doublePrecision("itc_amount").notNull(),
  matched: boolean("matched").notNull().default(false),
  mismatchReason: text("mismatch_reason"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertInvoiceSchema = createInsertSchema(invoicesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoicesTable.$inferSelect;
