import type { AdminRole } from "@/types/admin";

/**
 * Role-based access control matrix.
 *
 * Permissions are `<resource>:<action>`. Pages, server actions and route handlers
 * must check these on the server (see `requirePermission` in `lib/auth.ts`);
 * hiding a sidebar link is only a convenience, never the security boundary.
 *
 * The matrix below is a conservative starting point. Later admin modules can
 * add resources/actions here without touching the auth plumbing.
 */
export const RESOURCES = [
  "dashboard",
  "bookings",
  "customers",
  "enquiries",
  "vehicles",
  "vehicleCategories",
  "drivers",
  "locations",
  "routes",
  "payments",
  "content",
  "settings",
] as const;

export const ACTIONS = ["view", "manage"] as const;

export type Resource = (typeof RESOURCES)[number];
export type Action = (typeof ACTIONS)[number];
export type Permission = `${Resource}:${Action}`;

function all(): Permission[] {
  return RESOURCES.flatMap((resource) =>
    ACTIONS.map((action): Permission => `${resource}:${action}`),
  );
}

const ROLE_PERMISSIONS: Record<AdminRole, ReadonlySet<Permission>> = {
  ADMIN: new Set(all()),
  MANAGER: new Set(all().filter((permission) => permission !== "settings:manage")),
  STAFF: new Set<Permission>([
    "dashboard:view",
    "bookings:view",
    "bookings:manage",
    "customers:view",
    "enquiries:view",
    "enquiries:manage",
    "vehicles:view",
    "vehicleCategories:view",
    "drivers:view",
    "locations:view",
    "routes:view",
  ]),
};

export function can(role: AdminRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function canAny(role: AdminRole, permissions: Permission[]): boolean {
  return permissions.some((permission) => can(role, permission));
}

export class AdminForbiddenError extends Error {
  constructor(permission: Permission) {
    super(`Missing permission: ${permission}`);
    this.name = "AdminForbiddenError";
  }
}
