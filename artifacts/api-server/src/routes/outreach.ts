import { Router, type IRouter } from "express";
import { db, outreachPostsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListOutreachPostsQueryParams,
  CreateOutreachPostBody,
  UpdateOutreachPostBody,
  GetOutreachPostParams,
  UpdateOutreachPostParams,
  DeleteOutreachPostParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/outreach", async (req, res): Promise<void> => {
  const qp = ListOutreachPostsQueryParams.safeParse(req.query);
  let posts = await db.select().from(outreachPostsTable).orderBy(desc(outreachPostsTable.createdAt));

  if (qp.success) {
    if (qp.data.publicOnly) posts = posts.filter(p => p.isPublished);
    if (qp.data.featuredOnly) posts = posts.filter(p => p.isFeatured);
  }

  res.json(posts.map(p => ({
    ...p,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  })));
});

router.post("/outreach", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateOutreachPostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const values: any = { ...parsed.data };
  if (values.isPublished && !values.publishedAt) {
    values.publishedAt = new Date();
  }

  const [post] = await db.insert(outreachPostsTable).values(values).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "outreach_post", String(post.id), `Outreach post "${post.title}" created`);

  res.status(201).json({ ...post, publishedAt: post.publishedAt?.toISOString() ?? null, createdAt: post.createdAt.toISOString(), updatedAt: post.updatedAt.toISOString() });
});

router.get("/outreach/:id", async (req, res): Promise<void> => {
  const params = GetOutreachPostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db.select().from(outreachPostsTable).where(eq(outreachPostsTable.id, params.data.id));
  if (!post) {
    res.status(404).json({ error: "Outreach post not found" });
    return;
  }
  res.json({ ...post, publishedAt: post.publishedAt?.toISOString() ?? null, createdAt: post.createdAt.toISOString(), updatedAt: post.updatedAt.toISOString() });
});

router.patch("/outreach/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateOutreachPostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOutreachPostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const values: any = { ...parsed.data };
  if (values.isPublished && !values.publishedAt) {
    values.publishedAt = new Date();
  }

  const [post] = await db.update(outreachPostsTable).set(values).where(eq(outreachPostsTable.id, params.data.id)).returning();
  if (!post) {
    res.status(404).json({ error: "Outreach post not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "outreach_post", String(post.id), `Outreach post "${post.title}" updated`);

  res.json({ ...post, publishedAt: post.publishedAt?.toISOString() ?? null, createdAt: post.createdAt.toISOString(), updatedAt: post.updatedAt.toISOString() });
});

router.delete("/outreach/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteOutreachPostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [post] = await db.delete(outreachPostsTable).where(eq(outreachPostsTable.id, params.data.id)).returning();
  if (!post) {
    res.status(404).json({ error: "Outreach post not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "outreach_post", String(post.id), `Outreach post deleted`);

  res.sendStatus(204);
});

export default router;
