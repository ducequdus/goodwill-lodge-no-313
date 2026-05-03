import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiLogsTable = pgTable("ai_assistant_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  userRole: text("user_role").notNull(),
  promptCategory: text("prompt_category").notNull(),
  promptText: text("prompt_text"),
  outputSummary: text("output_summary"),
  actionTaken: text("action_taken"),
  confirmationStatus: text("confirmation_status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiLogSchema = createInsertSchema(aiLogsTable).omit({ id: true, createdAt: true });
export type InsertAiLog = z.infer<typeof insertAiLogSchema>;
export type AiLog = typeof aiLogsTable.$inferSelect;

export const aiTemplatesTable = pgTable("ai_prompt_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  templateText: text("template_text").notNull(),
  rolesAllowed: text("roles_allowed").notNull().default("all"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAiTemplateSchema = createInsertSchema(aiTemplatesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAiTemplate = z.infer<typeof insertAiTemplateSchema>;
export type AiTemplate = typeof aiTemplatesTable.$inferSelect;
