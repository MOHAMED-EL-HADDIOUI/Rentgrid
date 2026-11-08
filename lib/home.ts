export function homeForRole(role?: string | null) {
  return role === "tenant" ? "/app/tenant" : "/app/dashboard";
}
