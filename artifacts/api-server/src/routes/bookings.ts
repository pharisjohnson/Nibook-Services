import { Router } from "express";
import { db, bookingsTable } from "@workspace/db";
import { CreateBookingBody, UpdateBookingBody, GetBookingParams, UpdateBookingParams, DeleteBookingParams, ListBookingsQueryParams } from "@workspace/api-zod";
import { eq, ilike, or } from "drizzle-orm";

const router = Router();

function toNum(v: string | number | null | undefined) {
  return v != null ? Number(v) : v;
}

function mapBooking(row: typeof bookingsTable.$inferSelect) {
  return { ...row, servicePrice: toNum(row.servicePrice) };
}

router.get("/bookings", async (req, res) => {
  try {
    const qp = ListBookingsQueryParams.safeParse(req.query);
    let query = db.select().from(bookingsTable).$dynamic();
    if (qp.success) {
      if (qp.data.status) {
        query = query.where(eq(bookingsTable.status, qp.data.status));
      } else if (qp.data.search) {
        const s = `%${qp.data.search}%`;
        query = query.where(
          or(
            ilike(bookingsTable.clientName, s),
            ilike(bookingsTable.bookingRef, s),
            ilike(bookingsTable.serviceName, s),
          )
        );
      }
    }
    const rows = await query;
    return res.json(rows.map(mapBooking));
  } catch (err) {
    req.log.error({ err }, "Failed to list bookings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/bookings", async (req, res) => {
  try {
    const parsed = CreateBookingBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body" });
    }
    const { clientName, clientPhone, serviceId, date, time, paymentMethod, notes } = parsed.data;
    const svcRows = await db.query.servicesTable.findFirst({ where: (t, { eq }) => eq(t.id, serviceId) });
    if (!svcRows) return res.status(400).json({ error: "Service not found" });
    const count = await db.$count(bookingsTable);
    const bookingRef = `B${String(count + 1001).padStart(4, "0")}`;
    const [created] = await db
      .insert(bookingsTable)
      .values({
        bookingRef,
        clientName,
        clientPhone: clientPhone ?? null,
        serviceId,
        serviceName: svcRows.name,
        servicePrice: svcRows.price,
        date,
        time,
        paymentMethod: paymentMethod ?? null,
        notes: notes ?? null,
        status: "pending",
      })
      .returning();
    return res.status(201).json(mapBooking(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create booking");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/bookings/:id", async (req, res) => {
  try {
    const params = GetBookingParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, params.data.id));
    if (!row) return res.status(404).json({ error: "Booking not found" });
    return res.json(mapBooking(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get booking");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/bookings/:id", async (req, res) => {
  try {
    const params = UpdateBookingParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateBookingBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request body" });
    const [updated] = await db
      .update(bookingsTable)
      .set(parsed.data)
      .where(eq(bookingsTable.id, params.data.id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Booking not found" });
    return res.json(mapBooking(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update booking");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/bookings/:id", async (req, res) => {
  try {
    const params = DeleteBookingParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    await db.delete(bookingsTable).where(eq(bookingsTable.id, params.data.id));
    return res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete booking");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
