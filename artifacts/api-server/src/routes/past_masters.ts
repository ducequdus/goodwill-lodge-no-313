import { Router, type IRouter } from "express";
import { db, pastMastersTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListPastMastersQueryParams,
  CreatePastMasterBody,
  UpdatePastMasterBody,
  GetPastMasterParams,
  UpdatePastMasterParams,
  DeletePastMasterParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/past-masters", async (req, res): Promise<void> => {
  const qp = ListPastMastersQueryParams.safeParse(req.query);
  let masters = await db.select().from(pastMastersTable).orderBy(asc(pastMastersTable.displayOrder));

  if (qp.success) {
    if (qp.data.publicOnly) masters = masters.filter(m => m.isPublished);
    if (qp.data.featuredOnly) masters = masters.filter(m => m.isFeatured);
  }

  res.json(masters.map(m => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  })));
});

router.post("/past-masters", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreatePastMasterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [master] = await db.insert(pastMastersTable).values(parsed.data).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "past_master", String(master.id), `Past Master "${master.fullName}" added`);

  res.status(201).json({ ...master, createdAt: master.createdAt.toISOString(), updatedAt: master.updatedAt.toISOString() });
});

router.get("/past-masters/:id", async (req, res): Promise<void> => {
  const params = GetPastMasterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [master] = await db.select().from(pastMastersTable).where(eq(pastMastersTable.id, params.data.id));
  if (!master) {
    res.status(404).json({ error: "Past Master not found" });
    return;
  }
  res.json({ ...master, createdAt: master.createdAt.toISOString(), updatedAt: master.updatedAt.toISOString() });
});

router.patch("/past-masters/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdatePastMasterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePastMasterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [master] = await db.update(pastMastersTable).set(parsed.data).where(eq(pastMastersTable.id, params.data.id)).returning();
  if (!master) {
    res.status(404).json({ error: "Past Master not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "past_master", String(master.id), `Past Master "${master.fullName}" updated`);

  res.json({ ...master, createdAt: master.createdAt.toISOString(), updatedAt: master.updatedAt.toISOString() });
});

router.delete("/past-masters/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeletePastMasterParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [master] = await db.delete(pastMastersTable).where(eq(pastMastersTable.id, params.data.id)).returning();
  if (!master) {
    res.status(404).json({ error: "Past Master not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "past_master", String(master.id), `Past Master "${master.fullName}" deleted`);

  res.sendStatus(204);
});

export default router;
