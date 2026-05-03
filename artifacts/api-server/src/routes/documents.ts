import { Router, type IRouter } from "express";
import { db, documentsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListDocumentsQueryParams,
  CreateDocumentBody,
  UpdateDocumentBody,
  GetDocumentParams,
  UpdateDocumentParams,
  DeleteDocumentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/documents", async (req, res): Promise<void> => {
  let sessionUser: ReturnType<typeof requireAuth>;
  try { sessionUser = requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const qp = ListDocumentsQueryParams.safeParse(req.query);
  let docs = await db.select().from(documentsTable).where(eq(documentsTable.isArchived, false)).orderBy(desc(documentsTable.createdAt));

  if (qp.success && qp.data.category) {
    docs = docs.filter(d => d.category === qp.data.category);
  }

  res.json(docs.map(d => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  })));
});

router.post("/documents", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doc] = await db.insert(documentsTable).values({ ...parsed.data, uploadedById: user.id, isArchived: false }).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "document", String(doc.id), `Document "${doc.title}" uploaded`);

  res.status(201).json({ ...doc, createdAt: doc.createdAt.toISOString(), updatedAt: doc.updatedAt.toISOString() });
});

router.get("/documents/:id", async (req, res): Promise<void> => {
  try { requireAuth(req); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = GetDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.select().from(documentsTable).where(eq(documentsTable.id, params.data.id));
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }
  res.json({ ...doc, createdAt: doc.createdAt.toISOString(), updatedAt: doc.updatedAt.toISOString() });
});

router.patch("/documents/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doc] = await db.update(documentsTable).set(parsed.data).where(eq(documentsTable.id, params.data.id)).returning();
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "document", String(doc.id));

  res.json({ ...doc, createdAt: doc.createdAt.toISOString(), updatedAt: doc.updatedAt.toISOString() });
});

router.delete("/documents/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db.delete(documentsTable).where(eq(documentsTable.id, params.data.id)).returning();
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "document", String(doc.id));

  res.sendStatus(204);
});

export default router;
