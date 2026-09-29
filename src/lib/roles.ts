import type { RoleGrant } from "@/lib/types";

export type AppRole = RoleGrant["roles"][number];

export function validRoleGrant(value: unknown): value is RoleGrant {
  if (!value || typeof value !== "object") return false;
  const grant = value as Partial<RoleGrant>;
  return Array.isArray(grant.roles) && grant.roles.length > 0
    && grant.roles.every(role => ["superadmin", "teacher", "expert"].includes(role))
    && Array.isArray(grant.institutionIds)
    && grant.institutionIds.every(id => typeof id === "string" && /^[A-Za-z0-9_-]{1,120}$/.test(id));
}

export function hasRole(grant: RoleGrant | null | undefined, role: AppRole) {
  return (grant?.roles ?? []).includes(role);
}

export function roleLabel(role: AppRole) {
  if (role === "superadmin") return "administración";
  if (role === "teacher") return "docente";
  return "experto";
}

export function defaultRoleDestination(grant: RoleGrant | null | undefined) {
  const roles = grant?.roles ?? [];
  if (roles.includes("superadmin")) return "/admin";
  if (roles.includes("teacher")) return "/admin";
  if (roles.includes("expert")) return "/expert";
  return null;
}

export function needsRoleChoice(grant: RoleGrant | null | undefined) {
  const roles = grant?.roles ?? [];
  return roles.includes("teacher") && roles.includes("expert") && !roles.includes("superadmin");
}
