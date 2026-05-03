import { Router, type IRouter } from "express";
import { db, lodgeSettingsTable, pagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  UpdateLodgeSettingsBody,
  UpdatePageBody,
  GetPageParams,
  UpdatePageParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Lodge settings
router.get("/lodge/settings", async (_req, res): Promise<void> => {
  const [settings] = await db.select().from(lodgeSettingsTable).limit(1);
  if (!settings) {
    res.status(404).json({ error: "Lodge settings not found" });
    return;
  }
  res.json({
    ...settings,
    updatedAt: settings.updatedAt.toISOString(),
  });
});

router.patch("/lodge/settings", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireAuth>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = UpdateLodgeSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(lodgeSettingsTable).limit(1);
  let updated;
  if (existing) {
    [updated] = await db.update(lodgeSettingsTable).set(parsed.data).where(eq(lodgeSettingsTable.id, existing.id)).returning();
  } else {
    [updated] = await db.insert(lodgeSettingsTable).values(parsed.data as any).returning();
  }

  await createAuditLog(user.id, user.email, user.role, "update", "lodge_settings", String(updated.id), "Lodge settings updated");

  res.json({ ...updated, updatedAt: updated.updatedAt.toISOString() });
});

// Pages
router.get("/lodge/pages", async (_req, res): Promise<void> => {
  const pages = await db.select().from(pagesTable).orderBy(pagesTable.slug);
  res.json(pages.map(p => ({ ...p, updatedAt: p.updatedAt.toISOString() })));
});

router.get("/lodge/pages/:slug", async (req, res): Promise<void> => {
  const params = GetPageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [page] = await db.select().from(pagesTable).where(eq(pagesTable.slug, params.data.slug));
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }
  res.json({ ...page, updatedAt: page.updatedAt.toISOString() });
});

router.patch("/lodge/pages/:slug", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireAuth>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdatePageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [page] = await db.update(pagesTable).set(parsed.data).where(eq(pagesTable.slug, params.data.slug)).returning();
  if (!page) {
    res.status(404).json({ error: "Page not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "page", page.slug, `Page "${page.title}" updated`);

  res.json({ ...page, updatedAt: page.updatedAt.toISOString() });
});

export default router;
