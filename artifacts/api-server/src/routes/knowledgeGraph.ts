import { Router, type IRouter } from "express";
import { GetKnowledgeGraphResponse, GetKnowledgeGraphNodeParams, GetKnowledgeGraphNodeResponse } from "@workspace/api-zod";
import { buildKnowledgeGraph, getKnowledgeGraphNodeDetail } from "../lib/domain";

const router: IRouter = Router();

router.get("/knowledge-graph", async (_req, res): Promise<void> => {
  const graph = await buildKnowledgeGraph();
  res.json(GetKnowledgeGraphResponse.parse(graph));
});

router.get("/knowledge-graph/nodes/:id", async (req, res): Promise<void> => {
  const params = GetKnowledgeGraphNodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const detail = await getKnowledgeGraphNodeDetail(params.data.id);
  if (!detail) {
    res.status(404).json({ error: "Node not found" });
    return;
  }
  res.json(GetKnowledgeGraphNodeResponse.parse(detail));
});

export default router;
