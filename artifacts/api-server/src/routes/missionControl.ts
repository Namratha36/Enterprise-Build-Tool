import { Router, type IRouter } from "express";
import { GetMissionControlResponse } from "@workspace/api-zod";
import { computeMissionSummary } from "../lib/domain";

const router: IRouter = Router();

router.get("/mission-control", async (_req, res): Promise<void> => {
  const summary = await computeMissionSummary();
  res.json(GetMissionControlResponse.parse(summary));
});

export default router;
