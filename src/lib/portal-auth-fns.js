// Portal settings, user management, member profile and activity log — JSON edition.
// Ported from the TanStack Start server functions; same export names / shapes.

import { entities } from "@/api/entities";
import { writeLog } from "@/lib/audit-log";
import { getCurrentUser } from "@/lib/auth-store";
import {
  can,
  isActiveUser,
  normalizePermissions,
  PORTAL_ROLES,
  resolvePermissions,
  resolvePortalRole,
  userField,
} from "@/lib/portalRoles";

const SETTINGS_KEY = "site";
const DEFAULT_INVITE_PASSWORD = "Upaac@123";

const forbidden = (message = "You do not have permission to do that") =>
  Object.assign(new Error(message), { status: 403 });
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw Object.assign(new Error("You must be signed in"), { status: 401 });
  return user;
}

const assertSuperAdmin = (user) => {
  if (!isActiveUser(user)) throw forbidden("Your account is deactivated");
  if (resolvePortalRole(user) !== "super_admin") throw forbidden("Super Admin access required");
};

const assertPermission = (user, moduleKey, action) => {
  if (!isActiveUser(user)) throw forbidden("Your account is deactivated");
  if (!can(user, moduleKey, action)) throw forbidden("You do not have permission to do that");
};

async function readSettings() {
  const res = await entities.PortalSetting.filter({ key: SETTINGS_KEY }, { limit: 1 });
  const rec = res?.items?.[0];
  return {
    registration_enabled: rec?.registration_enabled !== false,
    logo_url: rec?.logo_url || "",
  };
}

async function fetchUsers() {
  const res = await entities.User.list({ limit: 500 });
  return res?.items ?? [];
}

async function findPendingInvite(email) {
  const normalized = (email || "").trim().toLowerCase();
  if (!normalized) return null;
  const res = await entities.PendingInvite.filter(
    { email: { $regex: `^${escapeRegex(normalized)}$`, $options: "i" } },
    { limit: 1 },
  );
  return res?.items?.[0] ?? null;
}

/* ----- Portal settings ----- */

export async function getPortalSettings() {
  return readSettings();
}

export async function savePortalSettings({ data } = {}) {
  const user = await requireUser();
  assertSuperAdmin(user);
  const res = await entities.PortalSetting.filter({ key: SETTINGS_KEY }, { limit: 1 });
  const rec = res?.items?.[0];
  const patch = {};
  if (typeof data.registration_enabled === "boolean") patch.registration_enabled = data.registration_enabled;
  if (typeof data.logo_url === "string") patch.logo_url = data.logo_url;
  if (rec) await entities.PortalSetting.update(rec.id, patch);
  else
    await entities.PortalSetting.create({
      key: SETTINGS_KEY,
      registration_enabled: patch.registration_enabled ?? true,
      logo_url: patch.logo_url ?? "",
    });
  await writeLog(entities, user, {
    action: "settings",
    module: "Settings",
    target: "Portal settings",
    detail:
      typeof data.registration_enabled === "boolean"
        ? `Public registration ${data.registration_enabled ? "enabled" : "disabled"}`
        : typeof data.logo_url === "string"
          ? data.logo_url
            ? "Portal logo updated"
            : "Portal logo removed"
          : "",
  });
  return readSettings();
}

/* ----- Registration helpers ----- */

export async function completeRegistration() {
  const user = await requireUser();
  const settings = await readSettings();
  const invite = await findPendingInvite(user.email);
  if (!settings.registration_enabled && !invite) throw forbidden("Registration is currently closed by UPAAC");
  if (userField(user, "portal_role")) return { ok: true, role: resolvePortalRole(user) };
  await entities.User.update(user.id, { membership_status: "pending", is_active: true });
  return { ok: true, role: "member", pending: true };
}

export async function applyPendingInvite() {
  const user = await requireUser();
  const invite = await findPendingInvite(user.email);
  if (!invite) return { applied: false, portal_role: null };
  const portalRole = PORTAL_ROLES[invite.portal_role] ? invite.portal_role : "member";
  await entities.User.update(user.id, {
    portal_role: portalRole,
    is_active: true,
    role: portalRole === "super_admin" ? "admin" : "user",
    ...(invite.full_name && !user.full_name ? { full_name: invite.full_name } : {}),
  });
  await entities.PendingInvite.delete(invite.id);
  return { applied: true, portal_role: portalRole };
}

/* ----- Sign-in history ----- */

export async function recordLogin() {
  const user = await requireUser();
  await writeLog(entities, user, {
    action: "login",
    module: "Authentication",
    detail: `Signed in as ${PORTAL_ROLES[resolvePortalRole(user)]?.label || "Member"}`,
  });
  return { ok: true };
}

export async function recordLogout() {
  const user = await getCurrentUser();
  if (user) {
    await writeLog(entities, user, { action: "logout", module: "Authentication", detail: "Signed out" });
  }
  return { ok: true };
}

export async function getMyLoginHistory() {
  const user = await requireUser();
  const res = await entities.ActivityLog.filter(
    { actor_id: user.id, action: { $in: ["login", "logout"] } },
    { sort: "-created_date", limit: 10 },
  );
  return res.items ?? [];
}

export async function listActivityLogs({ data = {} } = {}) {
  const user = await requireUser();
  assertPermission(user, "logs", "view");
  const query = {};
  if (data.module) query.module = data.module;
  if (data.action) query.action = data.action;
  const term = (data.search || "").trim();
  if (term) {
    const rx = { $regex: escapeRegex(term), $options: "i" };
    query.$or = [{ actor_name: rx }, { actor_email: rx }, { target: rx }, { detail: rx }];
  }
  return entities.ActivityLog.filter(query, { sort: "-created_date", limit: data.limit ?? 25, cursor: data.cursor });
}

/* ----- Super Admin: user management ----- */

export async function listPortalUsers() {
  const user = await requireUser();
  assertSuperAdmin(user);
  const users = await fetchUsers();
  return users
    .map((u) => ({
      id: u.id,
      full_name: u.full_name || "",
      email: u.email || "",
      portal_role: resolvePortalRole(u),
      is_active: u.is_active !== false,
      permissions: resolvePermissions(u),
      created_date: u.created_date || null,
    }))
    .sort((a, b) => (a.full_name || a.email).localeCompare(b.full_name || b.email));
}

// SPA simplification: create a real, loginable account directly (default password)
// instead of emailing an invitation link.
export async function createPortalUser({ data } = {}) {
  const actor = await requireUser();
  assertSuperAdmin(actor);
  const email = data.email.toLowerCase();
  const existing = (await fetchUsers()).find((u) => (u.email || "").toLowerCase() === email);
  if (existing) {
    throw Object.assign(new Error("An account with this email already exists — change their role in the list instead"), {
      status: 409,
    });
  }
  const created = await entities.User.create({
    email,
    full_name: data.full_name || "",
    password: DEFAULT_INVITE_PASSWORD,
    portal_role: data.portal_role,
    role: data.portal_role === "super_admin" ? "admin" : "user",
    is_active: true,
    email_verified: true,
  });
  await writeLog(entities, actor, {
    action: "create",
    module: "Users",
    target: email,
    detail: `Created as ${PORTAL_ROLES[data.portal_role].label}`,
  });
  return { ok: true, created: true, portal_role: data.portal_role, default_password: DEFAULT_INVITE_PASSWORD, id: created.id };
}

export async function updatePortalUser({ data } = {}) {
  const actor = await requireUser();
  assertSuperAdmin(actor);
  if (data.id === actor.id) throw forbidden("You cannot change your own role or account status");
  const target = await entities.User.get(data.id).catch(() => null);
  if (!target) throw forbidden("That account no longer exists");
  if (resolvePortalRole(target) === "super_admin") {
    throw forbidden("Super Admin accounts are protected and cannot be modified or deactivated");
  }
  const patch = {};
  if (data.portal_role) {
    patch.portal_role = data.portal_role;
    patch.role = data.portal_role === "super_admin" ? "admin" : "user";
  }
  if (typeof data.is_active === "boolean") patch.is_active = data.is_active;
  if (!Object.keys(patch).length) return { ok: true };
  await entities.User.update(data.id, patch);
  if (data.portal_role) {
    await writeLog(entities, actor, {
      action: "role_change",
      module: "Users",
      target: target.email || target.full_name || data.id,
      detail: `${PORTAL_ROLES[resolvePortalRole(target)].label} → ${PORTAL_ROLES[data.portal_role].label}`,
    });
  }
  if (typeof data.is_active === "boolean") {
    await writeLog(entities, actor, {
      action: "status_change",
      module: "Users",
      target: target.email || target.full_name || data.id,
      detail: data.is_active ? "Account activated" : "Account deactivated",
    });
  }
  return { ok: true };
}

export async function saveUserPermissions({ data } = {}) {
  const actor = await requireUser();
  assertSuperAdmin(actor);
  if (data.id === actor.id) throw forbidden("You cannot change your own permissions");
  const target = await entities.User.get(data.id).catch(() => null);
  if (!target) throw forbidden("That account no longer exists");
  const role = resolvePortalRole(target);
  if (role === "super_admin") throw forbidden("Super Admin accounts always have full access");
  const permissions = normalizePermissions(role, data.permissions);
  await entities.User.update(data.id, { permissions });
  await writeLog(entities, actor, {
    action: "settings",
    module: "Users",
    target: target.email || target.full_name || data.id,
    detail: `Permissions updated for ${PORTAL_ROLES[role].label}`,
  });
  return { ok: true, permissions };
}

/* ----- Member: own profile ----- */

const profileOf = (user) => ({
  full_name: user.full_name || "",
  email: user.email || "",
  phone: userField(user, "phone") || "",
  institution: userField(user, "institution") || "",
  research_interests: userField(user, "research_interests") || "",
  portal_role: resolvePortalRole(user),
  is_active: isActiveUser(user),
});

export async function getMyProfile() {
  const user = await requireUser();
  assertPermission(user, "profile", "view");
  const email = (user.email || "").toLowerCase();
  const memberQuery = email ? { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } } : null;
  const [memberRes, logins] = await Promise.all([
    memberQuery ? entities.Member.filter(memberQuery, { limit: 1 }) : Promise.resolve({ items: [] }),
    entities.ActivityLog.filter(
      { actor_id: user.id, action: { $in: ["login", "logout"] } },
      { sort: "-created_date", limit: 10 },
    ),
  ]);
  return {
    profile: profileOf(user),
    membership: memberRes?.items?.[0] ?? null,
    logins: logins?.items ?? [],
  };
}

export async function updateMyProfile({ data } = {}) {
  const user = await requireUser();
  assertPermission(user, "profile", "edit");
  const patch = {};
  if (data.phone !== undefined) patch.phone = data.phone;
  if (data.institution !== undefined) patch.institution = data.institution;
  if (data.research_interests !== undefined) patch.research_interests = data.research_interests;
  if (Object.keys(patch).length) await entities.User.update(user.id, patch);
  return { ok: true };
}
