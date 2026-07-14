import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, approvalsTable, complianceCasesTable } from "@workspace/db";
import {
  ListApprovalsResponse,
  DecideApprovalParams,
  DecideApprovalBody,
  DecideApprovalResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/approvals", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: approvalsTable.id,
      actionId: approvalsTable.actionId,
      caseId: approvalsTable.caseId,
      caseNumber: complianceCasesTable.caseNumber,
      title: approvalsTable.title,
      summary: approvalsTable.summary,
      aiReasoning: approvalsTable.aiReasoning,
      status: approvalsTable.status,
      requestedAt: approvalsTable.requestedAt,
      decidedAt: approvalsTable.decidedAt,
      notes: approvalsTable.notes,
    })
    .from(approvalsTable)
    .innerJoin(complianceCasesTable, eq(approvalsTable.caseId, complianceCasesTable.id))
    .orderBy(desc(approvalsTable.requestedAt));

  res.json(ListApprovalsResponse.parse(rows));
});

router.post("/approvals/:id/decision", async (req, res): Promise<void> => {
  const params = DecideApprovalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = DecideApprovalBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const statusMap = { approve: "approved", reject: "rejected", modify: "modified" } as const;

  const [updated] = await db
    .update(approvalsTable)
    .set({
      status: statusMap[body.data.decision],
      decidedAt: new Date(),
      notes: body.data.notes ?? null,
    })
    .where(eq(approvalsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Approval not found" });
    return;
  }

  const [relatedCase] = await db
    .select()
    .from(complianceCasesTable)
    .where(eq(complianceCasesTable.id, updated.caseId));

  res.json(
    DecideApprovalResponse.parse({
      ...updated,
      caseNumber: relatedCase?.caseNumber ?? "UNKNOWN",
    }),
  );
});

export default router;
