// Portal role model shared by the client and the server.
// The built-in `role` stays "admin" / "user" (platform rules rely on it); the portal
// role lives in `portal_role` on the user record and decides which dashboard a user gets.
// Only three portal roles exist: Super Admin, Admin and Member.

export const PORTAL_ROLES = {
  super_admin: {
    value: "super_admin",
    label: "Super Admin",
    dashboard: "/admin",
    hint: "Full control — users, roles, settings and every module",
  },
  admin: {
    value: "admin",
    label: "Admin",
    dashboard: "/admin",
    hint: "Members, events, content library, announcements and reports",
  },
  member: {
    value: "member",
    label: "Member",
    dashboard: "/member",
    hint: "Personal dashboard, profile, events and learning resources",
  },
};

export const ROLE_VALUES = Object.keys(PORTAL_ROLES);

// Older portal roles folded into the three current roles (records saved before the change).
const LEGACY_ROLES = { coordinator: "admin", student_researcher: "member" };

// Custom user fields can arrive at the top level or under `data`; read either.
export function userField(user, key) {
  if (!user) return undefined;
  return user[key] !== undefined ? user[key] : user.data?.[key];
}

// The effective portal role. A legacy admin without a portal_role is a Super Admin;
// anyone else without one is a Member (least privilege).
export function resolvePortalRole(user) {
  if (!user) return null;
  const role = userField(user, "portal_role");
  if (role && LEGACY_ROLES[role]) return LEGACY_ROLES[role];
  if (role && PORTAL_ROLES[role]) return role;
  return user.role === "admin" ? "super_admin" : "member";
}

export function isSuperAdmin(user) {
  return resolvePortalRole(user) === "super_admin";
}

// Super Admin and Admin share the management dashboard.
export function isManagementRole(role) {
  return role === "super_admin" || role === "admin";
}

export function roleLabel(user) {
  const role = resolvePortalRole(user);
  return role ? PORTAL_ROLES[role].label : "Guest";
}

export function dashboardPathFor(user) {
  const role = resolvePortalRole(user);
  return role ? PORTAL_ROLES[role].dashboard : "/";
}

export function isActiveUser(user) {
  return userField(user, "is_active") !== false;
}

export const DASHBOARD_ROOTS = ["/admin", "/member"];

export function isDashboardPath(pathname) {
  return DASHBOARD_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`));
}

// Post-sign-in hop that resolves the role and sends the user to the right dashboard.
export function authRedirectUrl(returnTo) {
  const rt = returnTo && returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
  return `/auth-redirect${rt}`;
}

/* ------------------------------------------------------------------ */
/* Per-user module permissions                                         */
/* ------------------------------------------------------------------ */

export const PERMISSION_ACTIONS = [
  { key: "view", label: "View" },
  { key: "add", label: "Add" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "download", label: "Download" },
];

const ALL_ACTIONS = PERMISSION_ACTIONS.map((a) => a.key);

// Modules a Super Admin can grant, and which of the five actions apply to each.
export const PERMISSION_MODULES = [
  { key: "dashboard", label: "Dashboard", actions: ["view"] },
  { key: "members", label: "Members", actions: ALL_ACTIONS },
  { key: "activities", label: "Activities", actions: ALL_ACTIONS },
  { key: "library", label: "Content Library", actions: ALL_ACTIONS },
  { key: "announcements", label: "Announcements", actions: ALL_ACTIONS },
  { key: "subscribers", label: "Subscribers", actions: ALL_ACTIONS },
  { key: "messages", label: "Messages", actions: ALL_ACTIONS },
  { key: "reports", label: "Reports", actions: ["view", "download"] },
  { key: "logs", label: "Activity Logs", actions: ["view", "download"] },
  { key: "profile", label: "My Profile", actions: ["view", "edit"] },
];

const MANAGEMENT_MODULES = ["members", "activities", "library", "announcements", "subscribers", "messages"];

// Builds a complete permission map; `granted(moduleKey, action)` decides each cell.
function buildPermissions(granted) {
  const out = {};
  for (const mod of PERMISSION_MODULES) {
    out[mod.key] = {};
    for (const action of mod.actions) out[mod.key][action] = !!granted(mod.key, action);
  }
  return out;
}

// What a role gets when no custom permissions have been saved for the user.
export function defaultPermissions(role) {
  if (role === "super_admin") return buildPermissions(() => true);
  if (role === "admin") {
    return buildPermissions((mod, action) => {
      if (mod === "dashboard") return action === "view";
      if (mod === "profile") return action === "view" || action === "edit";
      if (MANAGEMENT_MODULES.includes(mod)) return true;
      if (mod === "reports" || mod === "logs") return action === "view" || action === "download";
      return false;
    });
  }
  // Member: own dashboard and profile, plus viewing and downloading library resources.
  return buildPermissions((mod, action) => {
    if (mod === "dashboard") return action === "view";
    if (mod === "profile") return action === "view" || action === "edit";
    if (mod === "library") return action === "view" || action === "download";
    return false;
  });
}

// Merges a saved permission map over the role's defaults, keeping only known modules and actions.
export function normalizePermissions(role, stored) {
  const base = defaultPermissions(role);
  if (!stored || typeof stored !== "object") return base;
  const out = {};
  for (const mod of PERMISSION_MODULES) {
    out[mod.key] = {};
    for (const action of mod.actions) {
      const value = stored?.[mod.key]?.[action];
      out[mod.key][action] = typeof value === "boolean" ? value : base[mod.key][action];
    }
  }
  return out;
}

// Membership approval status of a member account (set by a Super Admin when the
// subscription request is approved or rejected). Null when the account has no request.
export function membershipStatus(user) {
  return userField(user, "membership_status") || null;
}

export const MEMBERSHIP_STATUS_LABELS = { pending: "Pending", approved: "Approved", rejected: "Rejected" };

// A member whose membership request has not been approved yet holds no member
// permissions beyond their own dashboard and profile.
const UNAPPROVED_MEMBER_PERMISSIONS = buildPermissions((mod, action) => {
  if (mod === "dashboard") return action === "view";
  if (mod === "profile") return action === "view" || action === "edit";
  return false;
});

// The permissions that actually apply to a user. Super Admin always has everything.
export function resolvePermissions(user) {
  const role = resolvePortalRole(user);
  if (role === "super_admin") return defaultPermissions("super_admin");
  if (role === "member" && ["pending", "rejected"].includes(membershipStatus(user))) {
    return UNAPPROVED_MEMBER_PERMISSIONS;
  }
  return normalizePermissions(role, userField(user, "permissions"));
}

// Does this user hold the given permission? Deactivated accounts hold none.
export function can(user, moduleKey, action) {
  if (!user || !isActiveUser(user)) return false;
  return resolvePermissions(user)?.[moduleKey]?.[action] === true;
}