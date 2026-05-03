import { Router, type IRouter } from "express";
import { db, announcementsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListAnnouncementsQueryParams,
  CreateAnnouncementBody,
  UpdateAnnouncementBody,
  GetAnnouncementParams,
  UpdateAnnouncementParams,
  DeleteAnnouncementParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/announcements", async (req, res): Promise<void> => {
  let sessionUser: ReturnType<typeof requireAuth>;
  try { sessionUser = requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const qp = ListAnnouncementsQueryParams.safeParse(req.query);
  let announcements = await db.select().from(announcementsTable).orderBy(desc(announcementsTable.createdAt));

  if (qp.success && qp.data.publishedOnly) {
    announcements = announcements.filter(a => a.isPublished);
  }

  res.json(announcements.map(a => ({
    ...a,
    publishedAt: a.publishedAt?.toISOString() ?? null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  })));
});

router.post("/announcements", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const values: any = { ...parsed.data, createdById: user.id };
  if (values.isPublished && !values.publishedAt) {
    values.publishedAt = new Date();
  }

  const [announcement] = await db.insert(announcementsTable).values(values).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "announcement", String(announcement.id), `Announcement "${announcement.title}" created`);

  res.status(201).json({
    ...announcement,
    publishedAt: announcement.publishedAt?.toISOString() ?? null,
    createdAt: announcement.createdAt.toISOString(),
    updatedAt: announcement.updatedAt.toISOString(),
  });
});

router.get("/announcements/:id", async (req, res): Promise<void> => {
  try { requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = GetAnnouncementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [announcement] = await db.select().from(announcementsTable).where(eq(announcementsTable.id, params.data.id));
  if (!announcement) {
    res.status(404).json({ error: "Announcement not found" });
    return;
  }
  res.json({
    ...announcement,
    publishedAt: announcement.publishedAt?.toISOString() ?? null,
    createdAt: announcement.createdAt.toISOString(),
    updatedAt: announcement.updatedAt.toISOString(),
  });
});

router.patch("/announcements/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateAnnouncementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const values: any = { ...parsed.data };
  if (values.isPublished) {
    values.publishedAt = new Date();
  }

  const [announcement] = await db.update(announcementsTable).set(values).where(eq(announcementsTable.id, params.data.id)).returning();
  if (!announcement) {
    res.status(404).json({ error: "Announcement not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "announcement", String(announcement.id));

  res.json({
    ...announcement,
    publishedAt: announcement.publishedAt?.toISOString() ?? null,
    createdAt: announcement.createdAt.toISOString(),
    updatedAt: announcement.updatedAt.toISOString(),
  });
});

router.delete("/announcements/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteAnnouncementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [announcement] = await db.delete(announcementsTable).where(eq(announcementsTable.id, params.data.id)).returning();
  if (!announcement) {
    res.status(404).json({ error: "Announcement not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "announcement", String(announcement.id));

  res.sendStatus(204);
});

export default router;
