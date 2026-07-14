import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, complianceCasesTable, vendorsTable } from "@workspace/db";
import {
  ListCasesResponse,
  GetCaseParams,
  GetCaseResponse,
  UpdateCaseStatusParams,
  UpdateCaseStatusBody,
  UpdateCaseStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/cases", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: complianceCasesTable.id,
      caseNumber: complianceCasesTable.caseNumber,
      vendorId: complianceCasesTable.vendorId,
      vendorName: vendorsTable.name,
      invoiceId: complianceCasesTable.invoiceId,
      itcAmount: complianceCasesTable.itcAmount,
      priority: complianceCasesTable.priority,
      status: complianceCasesTable.status,
      recoveryPlan: complianceCasesTable.recoveryPlan,
      dueDate: complianceCasesTable.dueDate,
      owner: complianceCasesTable.owner,
      confidenceScore: complianceCasesTable.confidenceScore,
      businessImpact: complianceCasesTable.businessImpact,
      createdAt: complianceCasesTable.createdAt,
      updatedAt: complianceCasesTable.updatedAt,
    })
    .from(complianceCasesTable)
    .innerJoin(vendorsTable, eq(complianceCasesTable.vendorId, vendorsTable.id))
    .orderBy(desc(complianceCasesTable.createdAt));

  res.json(ListCasesResponse.parse(rows));
});

router.get("/cases/:id", async (req, res): Promise<void> => {
  const params = GetCaseParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [row] = await db
    .select({
      id: complianceCasesTable.id,
      caseNumber: complianceCasesTable.caseNumber,
      vendorId: complianceCasesTable.vendorId,
      vendorName: vendorsTable.name,
      invoiceId: complianceCasesTable.invoiceId,
      itcAmount: complianceCasesTable.itcAmount,
      priority: complianceCasesTable.priority,
      status: complianceCasesTable.status,
      recoveryPlan: complianceCasesTable.recoveryPlan,
      dueDate: complianceCasesTable.dueDate,
      owner: complianceCasesTable.owner,
      confidenceScore: complianceCasesTable.confidenceScore,
      businessImpact: complianceCasesTable.businessImpact,
      createdAt: complianceCasesTable.createdAt,
      updatedAt: complianceCasesTable.updatedAt,
    })
    .from(complianceCasesTable)
    .innerJoin(vendorsTable, eq(complianceCasesTable.vendorId, vendorsTable.id))
    .where(eq(complianceCasesTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Case not found" });
    return;
  }
  res.json(GetCaseResponse.parse(row));
});

router.patch("/cases/:id/status", async (req, res): Promise<void> => {
  const params = UpdateCaseStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateCaseStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [updated] = await db
    .update(complianceCasesTable)
    .set({ status: body.data.status })
    .where(eq(complianceCasesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  const [vendor] = await db.select().from(vendorsTable).where(eq(vendorsTable.id, updated.vendorId));

  res.json(UpdateCaseStatusResponse.parse({ ...updated, vendorName: vendor?.name ?? "Unknown Vendor" }));
});

export default router;
