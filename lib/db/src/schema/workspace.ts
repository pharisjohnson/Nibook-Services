import { pgTable, serial, text, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const themeEnum = pgEnum("theme", ["classic", "midnight", "ocean", "forest", "rose", "amber"]);
export const planEnum = pgEnum("plan", ["free", "pro"]);

export const workspacesTable = pgTable("workspaces", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull(),
  slug: text("slug").notNull().unique(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull(),
  theme: themeEnum("theme").notNull().default("classic"),
  paymentMethods: text("payment_methods").array().notNull().default([]),
  whatsappNumber: text("whatsapp_number"),
  cancellationPolicy: text("cancellation_policy"),
  showPolicyOnBooking: boolean("show_policy_on_booking").notNull().default(false),
  plan: planEnum("plan").notNull().default("free"),
  ownerName: text("owner_name").notNull(),
  ownerEmail: text("owner_email").notNull(),
  ownerAvatar: text("owner_avatar"),
});

export const insertWorkspaceSchema = createInsertSchema(workspacesTable).omit({ id: true });
export type InsertWorkspace = z.infer<typeof insertWorkspaceSchema>;
export type Workspace = typeof workspacesTable.$inferSelect;
