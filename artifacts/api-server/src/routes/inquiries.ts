import { Router, type IRouter } from "express";
import { db, membershipInquiriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListInquiriesQueryParams,
  CreateInquiryBody,
  UpdateInquiryBody,
  GetInquiryParams,
  UpdateInquiryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/inquiries", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const qp = ListInquiriesQueryParams.safeParse(req.query);
  let inquiries = await db.select().from(membershipInquiriesTable).orderBy(desc(membershipInquiriesTable.createdAt));

  if (qp.success && qp.data.status) {
    inquiries = inquiries.filter(i => i.status === qp.data.status);
  }

  res.json(inquiries.map(i => ({
    ...i,
    createdAt: i.createdAt.toISOString(),
    updatedAt: i.updatedAt.toISOString(),
  })));
});

router.post("/inquiries", async (req, res): Promise<void> => {
  const parsed = CreateInquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (!parsed.data.consentGiven) {
    res.status(400).json({ error: "Consent is required" });
    return;
  }

  const { consentGiven, ...values } = parsed.data;

  const [inquiry] = await db.insert(membershipInquiriesTable).values({ ...values, status: "new", isArchived: false }).returning();

  res.status(201).json({ ...inquiry, createdAt: inquiry.createdAt.toISOString(), updatedAt: inquiry.updatedAt.toISOString() });
});

router.get("/inquiries/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = GetInquiryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [inquiry] = await db.select().from(membershipInquiriesTable).where(eq(membershipInquiriesTable.id, params.data.id));
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found" });
    return;
  }
  res.json({ ...inquiry, createdAt: inquiry.createdAt.toISOString(), updatedAt: inquiry.updatedAt.toISOString() });
});

router.patch("/inquiries/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateInquiryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateInquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [inquiry] = await db.update(membershipInquiriesTable).set(parsed.data).where(eq(membershipInquiriesTable.id, params.data.id)).returning();
  if (!inquiry) {
    res.status(404).json({ error: "Inquiry not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "inquiry", String(inquiry.id), `Inquiry status updated to ${inquiry.status}`);

  res.json({ ...inquiry, createdAt: inquiry.createdAt.toISOString(), updatedAt: inquiry.updatedAt.toISOString() });
});

export default router;
