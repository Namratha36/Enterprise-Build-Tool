import { Router, type IRouter } from "express";
import { QueryCopilotBody, QueryCopilotResponse } from "@workspace/api-zod";
import { answerCopilotQuery } from "../lib/domain";

const router: IRouter = Router();

router.post("/copilot/query", async (req, res): Promise<void> => {
  const body = QueryCopilotBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const answer = await answerCopilotQuery(body.data.question);
  res.json(QueryCopilotResponse.parse({ answer, generatedAt: new Date().toISOString() }));
});

export default router;
