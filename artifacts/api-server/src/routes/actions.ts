import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, caseActionsTable, complianceCasesTable } from "@workspace/db";
import {
  ListActionsResponse,
  UpdateActionStatusParams,
  UpdateActionStatusBody,
  UpdateActionStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/actions", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: caseActionsTable.id,
      caseId: caseActionsTable.caseId,
      caseNumber: complianceCasesTable.caseNumber,
      type: caseActionsTable.type,
      status: caseActionsTable.status,
      title: caseActionsTable.title,
      content: caseActionsTable.content,
      createdAt: caseActionsTable.createdAt,
    })
    .from(caseActionsTable)
    .innerJoin(complianceCasesTable, eq(caseActionsTable.caseId, complianceCasesTable.id))
    .orderBy(desc(caseActionsTable.createdAt));

  res.json(ListActionsResponse.parse(rows));
});

router.patch("/actions/:id/status", async (req, res): Promise<void> => {
  const params = UpdateActionStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = UpdateActionStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [updated] = await db
    .update(caseActionsTable)
    .set({ status: body.data.status })
    .where(eq(caseActionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Action not found" });
    return;
  }

  const [relatedCase] = await db
    .select()
    .from(complianceCasesTable)
    .where(eq(complianceCasesTable.id, updated.caseId));

  res.json(
    UpdateActionStatusResponse.parse({
      ...updated,
      caseNumber: relatedCase?.caseNumber ?? "UNKNOWN",
    }),
  );
});

export default router;
