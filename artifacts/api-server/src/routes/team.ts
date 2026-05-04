import { Router } from "express";
import { db, teamMembersTable } from "@workspace/db";
import { InviteTeamMemberBody, UpdateTeamMemberBody, UpdateTeamMemberParams, RemoveTeamMemberParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/team", async (req, res) => {
  try {
    const rows = await db.select().from(teamMembersTable);
    return res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to list team members");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/team", async (req, res) => {
  try {
    const parsed = InviteTeamMemberBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const [created] = await db.insert(teamMembersTable).values({ ...parsed.data, status: "invited" }).returning();
    return res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Failed to invite team member");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/team/:id", async (req, res) => {
  try {
    const params = UpdateTeamMemberParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateTeamMemberBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const [updated] = await db
      .update(teamMembersTable)
      .set(parsed.data)
      .where(eq(teamMembersTable.id, params.data.id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Team member not found" });
    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to update team member");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/team/:id", async (req, res) => {
  try {
    const params = RemoveTeamMemberParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    await db.delete(teamMembersTable).where(eq(teamMembersTable.id, params.data.id));
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to remove team member");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
