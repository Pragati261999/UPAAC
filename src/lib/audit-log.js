import { resolvePortalRole } from "@/lib/portalRoles";

// Writes one entry to the portal's activity log. Best-effort: a logging failure never
// blocks the action being recorded. `store` is the entity repository (`entities`).
export async function writeLog(store, user, { action, module = "", target = "", detail = "" }) {
  if (!user?.id) return;
  try {
    await store.ActivityLog.create({
      actor_id: user.id,
      actor_name: user.full_name || "",
      actor_email: user.email || "",
      actor_role: resolvePortalRole(user) || "",
      action,
      module,
      target: String(target || "").slice(0, 200),
      detail: String(detail || "").slice(0, 500),
    });
  } catch {
    // Best-effort logging only.
  }
}
