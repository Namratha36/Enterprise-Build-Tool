import { Router, type IRouter } from "express";
import { RunReconciliationResponse } from "@workspace/api-zod";
import { runReconciliationPass } from "../lib/domain";

const router: IRouter = Router();

router.post("/reconciliation/run", async (_req, res): Promise<void> => {
  const result = await runReconciliationPass();
  res.json(RunReconciliationResponse.parse(result));
});

export default router;
