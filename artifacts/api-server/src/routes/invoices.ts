import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, invoicesTable, vendorsTable } from "@workspace/db";
import { ListInvoicesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/invoices", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: invoicesTable.id,
      invoiceNumber: invoicesTable.invoiceNumber,
      vendorId: invoicesTable.vendorId,
      vendorName: vendorsTable.name,
      source: invoicesTable.source,
      invoiceDate: invoicesTable.invoiceDate,
      taxableValue: invoicesTable.taxableValue,
      gstAmount: invoicesTable.gstAmount,
      itcAmount: invoicesTable.itcAmount,
      matched: invoicesTable.matched,
      mismatchReason: invoicesTable.mismatchReason,
    })
    .from(invoicesTable)
    .innerJoin(vendorsTable, eq(invoicesTable.vendorId, vendorsTable.id))
    .orderBy(desc(invoicesTable.invoiceDate));

  res.json(ListInvoicesResponse.parse(rows));
});

export default router;
