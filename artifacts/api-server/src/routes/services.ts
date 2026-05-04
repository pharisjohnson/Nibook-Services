import { Router } from "express";
import { db, servicesTable } from "@workspace/db";
import { CreateServiceBody, UpdateServiceBody, GetServiceParams, UpdateServiceParams, DeleteServiceParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/services", async (req, res) => {
  try {
    const rows = await db.select().from(servicesTable);
    return res.json(rows.map(r => ({ ...r, price: Number(r.price) })));
  } catch (err) {
    req.log.error({ err }, "Failed to list services");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/services", async (req, res) => {
  try {
    const parsed = CreateServiceBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }
    const [created] = await db
      .insert(servicesTable)
      .values({ ...parsed.data, price: String(parsed.data.price) })
      .returning();
    return res.status(201).json({ ...created, price: Number(created.price) });
  } catch (err) {
    req.log.error({ err }, "Failed to create service");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/services/:id", async (req, res) => {
  try {
    const params = GetServiceParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(servicesTable).where(eq(servicesTable.id, params.data.id));
    if (!row) return res.status(404).json({ error: "Service not found" });
    return res.json({ ...row, price: Number(row.price) });
  } catch (err) {
    req.log.error({ err }, "Failed to get service");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/services/:id", async (req, res) => {
  try {
    const params = UpdateServiceParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateServiceBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const update: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.price !== undefined) update.price = String(parsed.data.price);
    const [updated] = await db
      .update(servicesTable)
      .set(update)
      .where(eq(servicesTable.id, params.data.id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Service not found" });
    return res.json({ ...updated, price: Number(updated.price) });
  } catch (err) {
    req.log.error({ err }, "Failed to update service");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/services/:id", async (req, res) => {
  try {
    const params = DeleteServiceParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    await db.delete(servicesTable).where(eq(servicesTable.id, params.data.id));
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete service");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
