import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, uploadsTable } from "@workspace/db";
import { UploadGstFileBody, UploadGstFileResponse, GetUploadStatusResponse } from "@workspace/api-zod";
import { parseGstCsv, ingestUploadRows } from "../lib/domain";

const router: IRouter = Router();

router.post("/uploads", async (req, res): Promise<void> => {
  const body = UploadGstFileBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const rows = parseGstCsv(body.data.content);
  if (rows.length === 0) {
    res.status(400).json({ error: "No valid rows found in the uploaded file." });
    return;
  }

  const rowsProcessed = await ingestUploadRows(rows, body.data.type);

  const [upload] = await db
    .insert(uploadsTable)
    .values({
      type: body.data.type,
      fileName: body.data.fileName,
      content: body.data.content,
      rowsProcessed,
    })
    .returning();

  res.status(201).json(UploadGstFileResponse.parse(upload));
});

router.get("/uploads/status", async (_req, res): Promise<void> => {
  const types: Array<"gstr1" | "gstr2b" | "gstr3b"> = ["gstr1", "gstr2b", "gstr3b"];
  const result = [];
  for (const type of types) {
    const [latest] = await db
      .select()
      .from(uploadsTable)
      .where(eq(uploadsTable.type, type))
      .orderBy(desc(uploadsTable.uploadedAt))
      .limit(1);
    result.push({
      type,
      uploaded: !!latest,
      fileName: latest?.fileName ?? null,
      rowsProcessed: latest?.rowsProcessed ?? null,
      uploadedAt: latest?.uploadedAt.toISOString() ?? null,
    });
  }
  res.json(GetUploadStatusResponse.parse(result));
});

export default router;
