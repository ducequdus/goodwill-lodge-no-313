import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pastMastersTable = pgTable("past_masters", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  yearsServed: text("years_served"),
  bio: text("bio"),
  notableContribution: text("notable_contribution"),
  photoUrl: text("photo_url"),
  isInMemoriam: boolean("is_in_memoriam").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(false),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPastMasterSchema = createInsertSchema(pastMastersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPastMaster = z.infer<typeof insertPastMasterSchema>;
export type PastMaster = typeof pastMastersTable.$inferSelect;
