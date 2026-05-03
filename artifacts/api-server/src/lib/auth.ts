import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { Request } from "express";

export const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export const ADMIN_ROLES = ["super_admin", "lodge_admin", "worshipful_master", "senior_warden", "junior_warden", "secretary", "treasurer", "officer", "content_editor"];
export const OFFICER_ROLES = ["worshipful_master", "senior_warden", "junior_warden", "secretary", "treasurer", "officer"];
export const MANAGEMENT_ROLES = ["super_admin", "lodge_admin"];

export function requireAuth(req: Request): { id: number; email: string; role: string } {
  const user = (req.session as any)?.user;
  if (!user) throw { status: 401, message: "Not authenticated" };
  return user;
}

export function requireRole(req: Request, roles: string[]): { id: number; email: string; role: string } {
  const user = requireAuth(req);
  if (!roles.includes(user.role)) throw { status: 403, message: "Forbidden" };
  return user;
}

export async function createAuditLog(
  userId: number | null,
  userEmail: string | null,
  userRole: string | null,
  action: string,
  entityType: string,
  entityId?: string | null,
  summary?: string | null
) {
  try {
    const { auditLogsTable } = await import("@workspace/db");
    await db.insert(auditLogsTable).values({
      userId,
      userEmail,
      userRole,
      action,
      entityType,
      entityId: entityId ?? null,
      summary: summary ?? null,
    });
  } catch (e) {
    // Non-fatal
  }
}
