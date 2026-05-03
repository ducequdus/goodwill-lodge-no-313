import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  CreateContactMessageBody,
  UpdateContactMessageBody,
  GetContactMessageParams,
  UpdateContactMessageParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/contact", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const messages = await db.select().from(contactMessagesTable).orderBy(desc(contactMessagesTable.createdAt));
  res.json(messages.map(m => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  })));
});

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = CreateContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (!parsed.data.consentGiven) {
    res.status(400).json({ error: "Consent is required" });
    return;
  }

  const { consentGiven, ...values } = parsed.data;

  const [message] = await db.insert(contactMessagesTable).values({ ...values, status: "new", isArchived: false }).returning();
  res.status(201).json({ ...message, createdAt: message.createdAt.toISOString(), updatedAt: message.updatedAt.toISOString() });
});

router.get("/contact/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = GetContactMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [message] = await db.select().from(contactMessagesTable).where(eq(contactMessagesTable.id, params.data.id));
  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }
  res.json({ ...message, createdAt: message.createdAt.toISOString(), updatedAt: message.updatedAt.toISOString() });
});

router.patch("/contact/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateContactMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [message] = await db.update(contactMessagesTable).set(parsed.data).where(eq(contactMessagesTable.id, params.data.id)).returning();
  if (!message) {
    res.status(404).json({ error: "Message not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "contact_message", String(message.id), `Message status updated to ${message.status}`);

  res.json({ ...message, createdAt: message.createdAt.toISOString(), updatedAt: message.updatedAt.toISOString() });
});

export default router;
