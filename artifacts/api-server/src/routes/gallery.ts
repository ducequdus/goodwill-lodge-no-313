import { Router, type IRouter } from "express";
import { db, galleryItemsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListGalleryItemsQueryParams,
  CreateGalleryItemBody,
  UpdateGalleryItemBody,
  GetGalleryItemParams,
  UpdateGalleryItemParams,
  DeleteGalleryItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/gallery", async (req, res): Promise<void> => {
  const qp = ListGalleryItemsQueryParams.safeParse(req.query);
  let items = await db.select().from(galleryItemsTable).orderBy(asc(galleryItemsTable.displayOrder));

  if (qp.success) {
    if (qp.data.publicOnly) items = items.filter(i => i.visibility === "public");
    if (qp.data.category) items = items.filter(i => i.category === qp.data.category);
    if (qp.data.featuredOnly) items = items.filter(i => i.isFeatured);
  }

  res.json(items.map(i => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
  })));
});

router.post("/gallery", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateGalleryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.insert(galleryItemsTable).values(parsed.data).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "gallery_item", String(item.id), `Gallery item "${item.title}" created`);

  res.status(201).json({ ...item, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() });
});

router.get("/gallery/:id", async (req, res): Promise<void> => {
  const params = GetGalleryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.select().from(galleryItemsTable).where(eq(galleryItemsTable.id, params.data.id));
  if (!item) {
    res.status(404).json({ error: "Gallery item not found" });
    return;
  }
  res.json({ ...item, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() });
});

router.patch("/gallery/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateGalleryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateGalleryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [item] = await db.update(galleryItemsTable).set(parsed.data).where(eq(galleryItemsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Gallery item not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "gallery_item", String(item.id), `Gallery item "${item.title}" updated`);

  res.json({ ...item, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString() });
});

router.delete("/gallery/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteGalleryItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [item] = await db.delete(galleryItemsTable).where(eq(galleryItemsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Gallery item not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "gallery_item", String(item.id), `Gallery item deleted`);

  res.sendStatus(204);
});

export default router;
