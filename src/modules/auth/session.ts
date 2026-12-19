import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import { getAuth } from "./auth";
import { type Access, hasAccess, type Role, type SessionUser } from "./roles";

export async function getSessionUser(): Promise<SessionUser | null> {
  // Read headers first: it opts the page into dynamic rendering before any env is required.
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  if (!session) return null;
  const { id, name, username, role } = session.user as {
    id: string;
    name: string;
    username?: string | null;
    role?: string | null;
  };
  return { id, name, username: username ?? "", role: (role as Role | null) ?? "employee" };
}

/** For Server Actions and services: throws an AppError instead of redirecting. */
export async function assertAccess(required: Access): Promise<SessionUser | null> {
  const user = await getSessionUser();
  if (required === "public") return user;
  if (!user) throw new AppError("unauthenticated", messages.errors.unauthenticated);
  if (!hasAccess(user, required)) throw new AppError("forbidden", messages.errors.forbidden);
  return user;
}

/** For pages and layouts: redirects anonymous users, 404s on missing privileges. */
export async function requirePageUser(required: Role = "employee"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!hasAccess(user, required)) notFound();
  return user;
}
