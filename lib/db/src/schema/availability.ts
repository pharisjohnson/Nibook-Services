import { pgTable, serial, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const availabilityTable = pgTable("availability", {
  id: serial("id").primaryKey(),
  mondayEnabled: boolean("monday_enabled").notNull().default(true),
  mondayStart: text("monday_start").notNull().default("08:00"),
  mondayEnd: text("monday_end").notNull().default("18:00"),
  tuesdayEnabled: boolean("tuesday_enabled").notNull().default(true),
  tuesdayStart: text("tuesday_start").notNull().default("08:00"),
  tuesdayEnd: text("tuesday_end").notNull().default("18:00"),
  wednesdayEnabled: boolean("wednesday_enabled").notNull().default(true),
  wednesdayStart: text("wednesday_start").notNull().default("09:00"),
  wednesdayEnd: text("wednesday_end").notNull().default("17:00"),
  thursdayEnabled: boolean("thursday_enabled").notNull().default(true),
  thursdayStart: text("thursday_start").notNull().default("08:00"),
  thursdayEnd: text("thursday_end").notNull().default("18:00"),
  fridayEnabled: boolean("friday_enabled").notNull().default(true),
  fridayStart: text("friday_start").notNull().default("08:00"),
  fridayEnd: text("friday_end").notNull().default("19:00"),
  saturdayEnabled: boolean("saturday_enabled").notNull().default(true),
  saturdayStart: text("saturday_start").notNull().default("09:00"),
  saturdayEnd: text("saturday_end").notNull().default("16:00"),
  sundayEnabled: boolean("sunday_enabled").notNull().default(false),
  sundayStart: text("sunday_start").notNull().default("10:00"),
  sundayEnd: text("sunday_end").notNull().default("14:00"),
  bufferMinutes: integer("buffer_minutes").notNull().default(15),
  minNoticeHours: integer("min_notice_hours").notNull().default(2),
  maxAdvanceDays: integer("max_advance_days").notNull().default(30),
  cancellationWindowHours: integer("cancellation_window_hours").notNull().default(24),
});

export const insertAvailabilitySchema = createInsertSchema(availabilityTable).omit({ id: true });
export type InsertAvailability = z.infer<typeof insertAvailabilitySchema>;
export type Availability = typeof availabilityTable.$inferSelect;

export const blockedDatesTable = pgTable("blocked_dates", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  reason: text("reason"),
});

export const insertBlockedDateSchema = createInsertSchema(blockedDatesTable).omit({ id: true });
export type InsertBlockedDate = z.infer<typeof insertBlockedDateSchema>;
export type BlockedDate = typeof blockedDatesTable.$inferSelect;
