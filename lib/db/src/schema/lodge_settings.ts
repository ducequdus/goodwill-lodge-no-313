import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const lodgeSettingsTable = pgTable("lodge_settings", {
  id: serial("id").primaryKey(),
  lodgeName: text("lodge_name").notNull().default("Goodwill Lodge No. 313"),
  lodgeNumber: text("lodge_number").notNull().default("313"),
  establishedDate: text("established_date").notNull().default("August 23, 1947"),
  city: text("city").notNull().default("Ferris"),
  state: text("state").notNull().default("Texas"),
  jurisdiction: text("jurisdiction").notNull().default("Most Worshipful Prince Hall Grand Lodge of Texas"),
  missionStatement: text("mission_statement"),
  logoUrl: text("logo_url"),
  grandLodgeUrl: text("grand_lodge_url").default("https://www.mwphglotx.org/"),
  facebookUrl: text("facebook_url"),
  instagramUrl: text("instagram_url"),
  twitterUrl: text("twitter_url"),
  youtubeUrl: text("youtube_url"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  footerText: text("footer_text"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertLodgeSettingsSchema = createInsertSchema(lodgeSettingsTable).omit({ id: true, updatedAt: true });
export type InsertLodgeSettings = z.infer<typeof insertLodgeSettingsSchema>;
export type LodgeSettings = typeof lodgeSettingsTable.$inferSelect;
