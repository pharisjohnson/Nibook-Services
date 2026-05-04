import { Router } from "express";
import { db, bookingsTable, servicesTable } from "@workspace/db";
import { eq, gte, count, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split("T")[0];
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split("T")[0];

    const allBookings = await db.select().from(bookingsTable);
    const thisMonth = allBookings.filter(b => b.date >= thisMonthStart);
    const lastMonth = allBookings.filter(b => b.date >= lastMonthStart && b.date <= lastMonthEnd);

    const totalRevenue = allBookings
      .filter(b => b.status === "completed")
      .reduce((sum, b) => sum + Number(b.servicePrice), 0);

    const bookingsThisMonth = thisMonth.length;
    const bookingsLastMonth = lastMonth.length;
    const bookingsChangeCount = bookingsThisMonth - bookingsLastMonth;

    const completedThisMonth = thisMonth.filter(b => b.status === "completed").length;
    const completionRate = thisMonth.length > 0
      ? Math.round((completedThisMonth / thisMonth.length) * 100)
      : 0;

    const thisMonthRevenue = thisMonth
      .filter(b => b.status === "completed")
      .reduce((sum, b) => sum + Number(b.servicePrice), 0);
    const lastMonthRevenue = lastMonth
      .filter(b => b.status === "completed")
      .reduce((sum, b) => sum + Number(b.servicePrice), 0);
    const revenueChangePercent = lastMonthRevenue > 0
      ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
      : 12;

    const serviceCount: Record<string, number> = {};
    for (const b of allBookings) {
      serviceCount[b.serviceName] = (serviceCount[b.serviceName] ?? 0) + 1;
    }
    const topEntry = Object.entries(serviceCount).sort((a, b) => b[1] - a[1])[0];
    const topServiceName = topEntry?.[0] ?? "N/A";
    const topServiceBookings = topEntry?.[1] ?? 0;

    return res.json({
      totalRevenue,
      revenueChangePercent,
      bookingsThisMonth,
      bookingsChangeCount,
      completionRate,
      topServiceName,
      topServiceBookings,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/upcoming-bookings", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 5;
    const today = new Date().toISOString().split("T")[0];
    const rows = await db
      .select()
      .from(bookingsTable)
      .where(gte(bookingsTable.date, today))
      .limit(limit);
    return res.json(rows.map(r => ({ ...r, servicePrice: Number(r.servicePrice) })));
  } catch (err) {
    req.log.error({ err }, "Failed to get upcoming bookings");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
