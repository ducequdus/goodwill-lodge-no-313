import { Router, type IRouter } from "express";
import { db, usersTable, eventsTable, membershipInquiriesTable, contactMessagesTable, auditLogsTable } from "@workspace/db";
import { eq, gte, desc } from "drizzle-orm";
import { requireRole, ADMIN_ROLES } from "../lib/auth";
import { ListAuditLogsQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const [allUsers, pendingUsers] = await Promise.all([
    db.select().from(usersTable).where(eq(usersTable.status, "active")),
    db.select().from(usersTable).where(eq(usersTable.status, "pending")),
  ]);

  const today = new Date().toISOString().split("T")[0];
  const upcomingEvents = await db.select().from(eventsTable)
    .where(gte(eventsTable.eventDate, today));

  const recentInquiries = await db.select().from(membershipInquiriesTable)
    .orderBy(desc(membershipInquiriesTable.createdAt))
    .limit(5);

  const newInquiries = recentInquiries.filter(i => i.status === "new");

  const recentMessages = await db.select().from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.createdAt))
    .limit(5);

  const newMessages = recentMessages.filter(m => m.status === "new");

  const recentAuditLogs = await db.select().from(auditLogsTable)
    .orderBy(desc(auditLogsTable.createdAt))
    .limit(10);

  const upcomingEventsList = upcomingEvents
    .filter(e => e.visibility === "public" && e.status === "published")
    .slice(0, 5);

  res.json({
    totalMembers: allUsers.length,
    pendingMembers: pendingUsers.length,
    upcomingEvents: upcomingEvents.length,
    newInquiries: newInquiries.length,
    newContactMessages: newMessages.length,
    pendingDrafts: 0,
    recentInquiries: recentInquiries.map(i => ({
      ...i,
      createdAt: i.createdAt.toISOString(),
      updatedAt: i.updatedAt.toISOString(),
    })),
    recentMessages: recentMessages.map(m => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    })),
    upcomingEventsList: upcomingEventsList.map(e => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })),
    recentAuditLogs: recentAuditLogs.map(log => ({
      ...log,
      createdAt: log.createdAt.toISOString(),
    })),
  });
});

router.get("/dashboard/audit-logs", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const qp = ListAuditLogsQueryParams.safeParse(req.query);
  let logs = await db.select().from(auditLogsTable).orderBy(desc(auditLogsTable.createdAt));

  if (qp.success) {
    if (qp.data.entityType) logs = logs.filter(l => l.entityType === qp.data.entityType);
    const limit = qp.data.limit || 50;
    logs = logs.slice(0, limit);
  } else {
    logs = logs.slice(0, 50);
  }

  res.json(logs.map(l => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  })));
});

export default router;
