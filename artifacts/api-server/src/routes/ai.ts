import { Router, type IRouter } from "express";
import { db, aiLogsTable, aiTemplatesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { requireAuth, requireRole, ADMIN_ROLES } from "../lib/auth";
import {
  CreateAiLogBody,
  CreateAiTemplateBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ai/logs", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const logs = await db.select().from(aiLogsTable).orderBy(desc(aiLogsTable.createdAt)).limit(100);
  res.json(logs.map(l => ({ ...l, createdAt: l.createdAt.toISOString() })));
});

router.post("/ai/logs", async (req, res): Promise<void> => {
  let sessionUser: ReturnType<typeof requireAuth>;
  try { sessionUser = requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateAiLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [log] = await db.insert(aiLogsTable).values({
    ...parsed.data,
    userId: sessionUser.id,
    userRole: sessionUser.role,
  }).returning();

  res.status(201).json({ ...log, createdAt: log.createdAt.toISOString() });
});

router.get("/ai/templates", async (req, res): Promise<void> => {
  try { requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const templates = await db.select().from(aiTemplatesTable).orderBy(desc(aiTemplatesTable.createdAt));
  res.json(templates.map(t => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  })));
});

router.post("/ai/templates", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateAiTemplateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [template] = await db.insert(aiTemplatesTable).values(parsed.data).returning();
  res.status(201).json({
    ...template,
    createdAt: template.createdAt.toISOString(),
    updatedAt: template.updatedAt.toISOString(),
  });
});

export default router;
