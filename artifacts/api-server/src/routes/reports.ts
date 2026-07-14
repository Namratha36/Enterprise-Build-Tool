import { Router, type IRouter } from "express";
import { GenerateReportBody, GenerateReportResponse, ExportCasesCsvResponse } from "@workspace/api-zod";
import { generateReportContent, exportCasesToCsv } from "../lib/domain";

const router: IRouter = Router();

router.post("/reports/generate", async (req, res): Promise<void> => {
  const body = GenerateReportBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }
  const report = await generateReportContent(body.data.type);
  res.json(GenerateReportResponse.parse(report));
});

router.get("/reports/export/csv", async (_req, res): Promise<void> => {
  const result = await exportCasesToCsv();
  res.json(ExportCasesCsvResponse.parse(result));
});

export default router;
