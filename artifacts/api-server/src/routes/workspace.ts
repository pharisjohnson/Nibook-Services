import { Router } from "express";
import { db, workspacesTable } from "@workspace/db";
import { UpdateWorkspaceBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/workspace", async (req, res) => {
  try {
    const rows = await db.select().from(workspacesTable).limit(1);
    if (!rows.length) {
      return res.status(404).json({ error: "Workspace not found" });
    }
    return res.json(rows[0]);
  } catch (err) {
    req.log.error({ err }, "Failed to get workspace");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/workspace", async (req, res) => {
  try {
    const parsed = UpdateWorkspaceBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }
    const rows = await db.select().from(workspacesTable).limit(1);
    if (!rows.length) {
      return res.status(404).json({ error: "Workspace not found" });
    }
    const [updated] = await db
      .update(workspacesTable)
      .set(parsed.data)
      .where(eq(workspacesTable.id, rows[0].id))
      .returning();
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update workspace");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
