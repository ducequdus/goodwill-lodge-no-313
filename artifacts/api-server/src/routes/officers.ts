import { Router, type IRouter } from "express";
import { db, officersTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListOfficersQueryParams,
  CreateOfficerBody,
  UpdateOfficerBody,
  GetOfficerParams,
  UpdateOfficerParams,
  DeleteOfficerParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/officers", async (req, res): Promise<void> => {
  const qp = ListOfficersQueryParams.safeParse(req.query);
  let officers = await db.select().from(officersTable).orderBy(asc(officersTable.displayOrder));
  
  if (qp.success) {
    if (qp.data.activeOnly) officers = officers.filter(o => o.isActive);
    if (qp.data.publicOnly) officers = officers.filter(o => o.isPublic);
  }

  res.json(officers.map(o => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  })));
});

router.post("/officers", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateOfficerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [officer] = await db.insert(officersTable).values(parsed.data).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "officer", String(officer.id), `Officer "${officer.fullName}" created`);

  res.status(201).json({ ...officer, createdAt: officer.createdAt.toISOString(), updatedAt: officer.updatedAt.toISOString() });
});

router.get("/officers/:id", async (req, res): Promise<void> => {
  const params = GetOfficerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [officer] = await db.select().from(officersTable).where(eq(officersTable.id, params.data.id));
  if (!officer) {
    res.status(404).json({ error: "Officer not found" });
    return;
  }
  res.json({ ...officer, createdAt: officer.createdAt.toISOString(), updatedAt: officer.updatedAt.toISOString() });
});

router.patch("/officers/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateOfficerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOfficerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [officer] = await db.update(officersTable).set(parsed.data).where(eq(officersTable.id, params.data.id)).returning();
  if (!officer) {
    res.status(404).json({ error: "Officer not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "officer", String(officer.id), `Officer "${officer.fullName}" updated`);

  res.json({ ...officer, createdAt: officer.createdAt.toISOString(), updatedAt: officer.updatedAt.toISOString() });
});

router.delete("/officers/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteOfficerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [officer] = await db.delete(officersTable).where(eq(officersTable.id, params.data.id)).returning();
  if (!officer) {
    res.status(404).json({ error: "Officer not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "officer", String(officer.id), `Officer "${officer.fullName}" deleted`);

  res.sendStatus(204);
});

export default router;
