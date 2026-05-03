import { Router, type IRouter } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq, desc, gte } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES } from "../lib/auth";
import {
  ListEventsQueryParams,
  CreateEventBody,
  UpdateEventBody,
  GetEventParams,
  UpdateEventParams,
  DeleteEventParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/events", async (req, res): Promise<void> => {
  const qp = ListEventsQueryParams.safeParse(req.query);
  let events = await db.select().from(eventsTable).orderBy(desc(eventsTable.eventDate));

  if (qp.success) {
    if (qp.data.publicOnly) events = events.filter(e => e.visibility === "public" && e.status === "published");
    if (qp.data.upcoming) {
      const today = new Date().toISOString().split("T")[0];
      events = events.filter(e => e.eventDate >= today);
    }
    if (qp.data.featuredOnly) events = events.filter(e => e.isFeatured);
    if (qp.data.status) events = events.filter(e => e.status === qp.data.status);
  }

  res.json(events.map(e => ({
    ...e,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  })));
});

router.post("/events", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db.insert(eventsTable).values(parsed.data).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "event", String(event.id), `Event "${event.title}" created`);

  res.status(201).json({ ...event, createdAt: event.createdAt.toISOString(), updatedAt: event.updatedAt.toISOString() });
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const params = GetEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, params.data.id));
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }
  res.json({ ...event, createdAt: event.createdAt.toISOString(), updatedAt: event.updatedAt.toISOString() });
});

router.patch("/events/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db.update(eventsTable).set(parsed.data).where(eq(eventsTable.id, params.data.id)).returning();
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "event", String(event.id), `Event "${event.title}" updated`);

  res.json({ ...event, createdAt: event.createdAt.toISOString(), updatedAt: event.updatedAt.toISOString() });
});

router.delete("/events/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [event] = await db.delete(eventsTable).where(eq(eventsTable.id, params.data.id)).returning();
  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "event", String(event.id), `Event "${event.title}" deleted`);

  res.sendStatus(204);
});

export default router;
