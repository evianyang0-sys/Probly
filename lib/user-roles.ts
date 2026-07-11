import type { UserRole } from "@/lib/types";

export function isUserRole(value: string): value is UserRole {
  return value === "user" || value === "admin";
}

export function canManageEvents(role: string) {
  return role === "admin";
}
