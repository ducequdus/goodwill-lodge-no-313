import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireRole, createAuditLog, ADMIN_ROLES, MANAGEMENT_ROLES, hashPassword } from "../lib/auth";
import {
  ListUsersQueryParams,
  CreateUserBody,
  UpdateUserBody,
  GetUserParams,
  UpdateUserParams,
  DeleteUserParams,
} from "@workspace/api-zod";

function serializeUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    status: user.status,
    phone: user.phone ?? null,
    city: user.city ?? null,
    state: user.state ?? null,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

const router: IRouter = Router();

router.get("/users", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const qp = ListUsersQueryParams.safeParse(req.query);
  let users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));

  if (qp.success) {
    if (qp.data.role) users = users.filter(u => u.role === qp.data.role);
    if (qp.data.status) users = users.filter(u => u.status === qp.data.status);
  }

  res.json(users.map(serializeUser));
});

router.post("/users", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, MANAGEMENT_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
  if (existing) {
    res.status(409).json({ error: "User with this email already exists" });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const { password, ...rest } = parsed.data;

  const [newUser] = await db.insert(usersTable).values({ ...rest, passwordHash }).returning();
  await createAuditLog(user.id, user.email, user.role, "create", "user", String(newUser.id), `User "${newUser.email}" created with role ${newUser.role}`);

  res.status(201).json(serializeUser(newUser));
});

router.get("/users/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, ADMIN_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = GetUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [targetUser] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!targetUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(serializeUser(targetUser));
});

router.patch("/users/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, MANAGEMENT_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = UpdateUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updatedUser] = await db.update(usersTable).set(parsed.data).where(eq(usersTable.id, params.data.id)).returning();
  if (!updatedUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "update", "user", String(updatedUser.id), `User "${updatedUser.email}" updated`);

  res.json(serializeUser(updatedUser));
});

router.delete("/users/:id", async (req, res): Promise<void> => {
  let user: ReturnType<typeof requireRole>;
  try { user = requireRole(req, MANAGEMENT_ROLES); } catch (e: any) {
    res.status(e.status || 401).json({ error: e.message });
    return;
  }

  const params = DeleteUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  if (params.data.id === user.id) {
    res.status(400).json({ error: "Cannot delete your own account" });
    return;
  }

  const [deletedUser] = await db.delete(usersTable).where(eq(usersTable.id, params.data.id)).returning();
  if (!deletedUser) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  await createAuditLog(user.id, user.email, user.role, "delete", "user", String(deletedUser.id), `User "${deletedUser.email}" deleted`);

  res.sendStatus(204);
});

export default router;
