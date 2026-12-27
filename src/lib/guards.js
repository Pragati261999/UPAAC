// Route guards for the protected dashboards, replacing the TanStack beforeLoad gates.
// Each returns the signed-in user, or throws a redirect Response.

import { redirect } from "react-router-dom";
import { getCurrentUser } from "@/lib/auth-store";
import { can, dashboardPathFor, isActiveUser, isManagementRole, resolvePortalRole } from "@/lib/portalRoles";

const SUPER_ADMIN_ONLY = ["/admin/users", "/admin/settings"];

const MODULE_PATHS = [
  { prefix: "/admin/members", module: "members" },
  { prefix: "/admin/activities", module: "activities" },
  { prefix: "/admin/library", module: "library" },
  { prefix: "/admin/announcements", module: "announcements" },
  { prefix: "/admin/subscribers", module: "subscribers" },
  { prefix: "/admin/messages", module: "messages" },
  { prefix: "/admin/reports", module: "reports" },
  { prefix: "/admin/logs", module: "logs" },
  { prefix: "/admin", module: "dashboard" },
];

function moduleForPath(pathname) {
  const match = MODULE_PATHS.find((p) => pathname === p.prefix || pathname.startsWith(`${p.prefix}/`));
  return match?.module ?? "dashboard";
}

export async function adminGuard({ request }) {
  const user = await getCurrentUser();
  const { pathname } = new URL(request.url);
  if (!user) throw redirect(`/login?returnTo=${encodeURIComponent(pathname)}`);
  if (!isActiveUser(user)) return user; // the shell renders AccountDeactivated
  const role = resolvePortalRole(user);
  if (!isManagementRole(role)) throw redirect(dashboardPathFor(user));
  const superAdminOnly = SUPER_ADMIN_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (role !== "super_admin" && superAdminOnly) throw redirect("/admin");
  if (!superAdminOnly) {
    const mod = moduleForPath(pathname);
    if (!can(user, mod, "view")) throw redirect(mod === "dashboard" ? "/" : "/admin");
  }
  return user;
}

export async function memberGuard({ request }) {
  const user = await getCurrentUser();
  const { pathname } = new URL(request.url);
  if (!user) throw redirect(`/login?returnTo=${encodeURIComponent(pathname)}`);
  if (!isActiveUser(user)) return user;
  if (resolvePortalRole(user) !== "member") throw redirect(dashboardPathFor(user));
  const moduleKey = pathname.startsWith("/member/profile") ? "profile" : "dashboard";
  if (!can(user, moduleKey, "view")) throw redirect("/");
  return user;
}
