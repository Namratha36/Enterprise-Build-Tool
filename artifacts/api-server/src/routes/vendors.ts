import { Router, type IRouter } from "express";
import { eq, ne, and, sql } from "drizzle-orm";
import { db, vendorsTable, complianceCasesTable } from "@workspace/db";
import { ListVendorsResponse, GetVendorParams, GetVendorResponse } from "@workspace/api-zod";

const router: IRouter = Router();

async function withPendingCases<T extends { id: number }>(vendors: T[]) {
  const counts = await db
    .select({
      vendorId: complianceCasesTable.vendorId,
      count: sql<number>`count(*)::int`,
    })
    .from(complianceCasesTable)
    .where(ne(complianceCasesTable.status, "resolved"))
    .groupBy(complianceCasesTable.vendorId);
  const countMap = new Map(counts.map((c) => [c.vendorId, c.count]));
  return vendors.map((v) => ({ ...v, pendingCases: countMap.get(v.id) ?? 0 }));
}

router.get("/vendors", async (_req, res): Promise<void> => {
  const vendors = await db.select().from(vendorsTable).orderBy(vendorsTable.riskScore);
  const withCounts = await withPendingCases(vendors);
  res.json(ListVendorsResponse.parse(withCounts.reverse()));
});

router.get("/vendors/:id", async (req, res): Promise<void> => {
  const params = GetVendorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, params.data.id));
  if (!vendor) {
    res.status(404).json({ error: "Vendor not found" });
    return;
  }
  const [withCount] = await withPendingCases([vendor]);
  res.json(GetVendorResponse.parse(withCount));
});

export default router;
