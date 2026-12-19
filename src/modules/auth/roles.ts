export type Role = "admin" | "employee";

export type SessionUser = {
  id: string;
  name: string;
  username: string;
  role: Role;
};

/** Access levels an action or page can require. */
export type Access = Role | "public";

/** Admins can do everything employees can; "public" needs no session. */
export function hasAccess(user: SessionUser | null, required: Access): boolean {
  if (required === "public") return true;
  if (!user) return false;
  return required === "employee" || user.role === "admin";
}
