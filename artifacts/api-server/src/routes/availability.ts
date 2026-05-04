import { Router } from "express";
import { db, availabilityTable, blockedDatesTable } from "@workspace/db";
import { UpdateAvailabilityBody, CreateBlockedDateBody, DeleteBlockedDateParams } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

function mapAvailability(row: typeof availabilityTable.$inferSelect) {
  return {
    monday:    { enabled: row.mondayEnabled,    startTime: row.mondayStart,    endTime: row.mondayEnd },
    tuesday:   { enabled: row.tuesdayEnabled,   startTime: row.tuesdayStart,   endTime: row.tuesdayEnd },
    wednesday: { enabled: row.wednesdayEnabled, startTime: row.wednesdayStart, endTime: row.wednesdayEnd },
    thursday:  { enabled: row.thursdayEnabled,  startTime: row.thursdayStart,  endTime: row.thursdayEnd },
    friday:    { enabled: row.fridayEnabled,    startTime: row.fridayStart,    endTime: row.fridayEnd },
    saturday:  { enabled: row.saturdayEnabled,  startTime: row.saturdayStart,  endTime: row.saturdayEnd },
    sunday:    { enabled: row.sundayEnabled,    startTime: row.sundayStart,    endTime: row.sundayEnd },
    bufferMinutes: row.bufferMinutes,
    minNoticeHours: row.minNoticeHours,
    maxAdvanceDays: row.maxAdvanceDays,
    cancellationWindowHours: row.cancellationWindowHours,
  };
}

router.get("/availability", async (req, res) => {
  try {
    const rows = await db.select().from(availabilityTable).limit(1);
    if (!rows.length) return res.status(404).json({ error: "Availability not configured" });
    return res.json(mapAvailability(rows[0]));
  } catch (err) {
    req.log.error({ err }, "Failed to get availability");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/availability", async (req, res) => {
  try {
    const parsed = UpdateAvailabilityBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const rows = await db.select().from(availabilityTable).limit(1);
    if (!rows.length) return res.status(404).json({ error: "Availability not configured" });
    const update: Record<string, unknown> = {};
    const d = parsed.data;
    if (d.monday)    { update.mondayEnabled = d.monday.enabled;       update.mondayStart = d.monday.startTime;       update.mondayEnd = d.monday.endTime; }
    if (d.tuesday)   { update.tuesdayEnabled = d.tuesday.enabled;     update.tuesdayStart = d.tuesday.startTime;     update.tuesdayEnd = d.tuesday.endTime; }
    if (d.wednesday) { update.wednesdayEnabled = d.wednesday.enabled; update.wednesdayStart = d.wednesday.startTime; update.wednesdayEnd = d.wednesday.endTime; }
    if (d.thursday)  { update.thursdayEnabled = d.thursday.enabled;   update.thursdayStart = d.thursday.startTime;  update.thursdayEnd = d.thursday.endTime; }
    if (d.friday)    { update.fridayEnabled = d.friday.enabled;       update.fridayStart = d.friday.startTime;      update.fridayEnd = d.friday.endTime; }
    if (d.saturday)  { update.saturdayEnabled = d.saturday.enabled;   update.saturdayStart = d.saturday.startTime;  update.saturdayEnd = d.saturday.endTime; }
    if (d.sunday)    { update.sundayEnabled = d.sunday.enabled;       update.sundayStart = d.sunday.startTime;      update.sundayEnd = d.sunday.endTime; }
    if (d.bufferMinutes !== undefined) update.bufferMinutes = d.bufferMinutes;
    if (d.minNoticeHours !== undefined) update.minNoticeHours = d.minNoticeHours;
    if (d.maxAdvanceDays !== undefined) update.maxAdvanceDays = d.maxAdvanceDays;
    if (d.cancellationWindowHours !== undefined) update.cancellationWindowHours = d.cancellationWindowHours;
    const [updated] = await db.update(availabilityTable).set(update).where(eq(availabilityTable.id, rows[0].id)).returning();
    return res.json(mapAvailability(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update availability");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/availability/blocked-dates", async (req, res) => {
  try {
    const rows = await db.select().from(blockedDatesTable);
    return res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to list blocked dates");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/availability/blocked-dates", async (req, res) => {
  try {
    const parsed = CreateBlockedDateBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const [created] = await db.insert(blockedDatesTable).values(parsed.data).returning();
    return res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Failed to create blocked date");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/availability/blocked-dates/:id", async (req, res) => {
  try {
    const params = DeleteBlockedDateParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    await db.delete(blockedDatesTable).where(eq(blockedDatesTable.id, params.data.id));
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete blocked date");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
