// Authentication, JSON edition. No cookies, OTP email or platform MFA — the signed-in
// user's id lives in localStorage and credentials are checked against the JSON API.
// Same export names / return shapes the auth pages expect.

import { API_BASE, entities } from "@/api/entities";
import { clearSession, getCurrentUser, sanitize, setSession } from "@/lib/auth-store";
import { DEFAULT_PASSWORD_POLICY, validatePasswordAgainstPolicy } from "@/lib/passwordPolicy";
import { PORTAL_ROLES } from "@/lib/portalRoles";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function findUserByEmail(email) {
  const res = await entities.User.filter(
    { email: { $regex: `^${escapeRegex((email || "").toLowerCase())}$`, $options: "i" } },
    { limit: 1 },
  );
  return res.items?.[0] ?? null;
}

export async function getSessionUser() {
  return { user: await getCurrentUser() };
}

export async function getAuthConfig() {
  return { password_policy: DEFAULT_PASSWORD_POLICY };
}

export async function loginWithPassword({ data } = {}) {
  // Remote backend: verify credentials server-side so passwords never reach the
  // browser. The /api/auth/login route returns an already-sanitized user.
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: data.email, password: data.password }),
    });
    if (!res.ok) {
      let message = res.status === 403 ? "Please verify your email address before signing in." : "Invalid email or password";
      try {
        const body = await res.json();
        if (body?.error) message = body.error;
      } catch {
        /* keep default message */
      }
      throw Object.assign(new Error(message), { status: res.status });
    }
    const { user } = await res.json();
    setSession(user.id);
    return { ok: true, user };
  }

  // Local (in-browser) store: compare in the browser against the seeded data.
  const user = await findUserByEmail(data.email);
  if (!user || user.password !== data.password) {
    throw Object.assign(new Error("Invalid email or password"), { status: 401 });
  }
  if (user.email_verified === false) {
    throw Object.assign(new Error("Please verify your email address before signing in."), { status: 403 });
  }
  setSession(user.id);
  return { ok: true, user: sanitize(user) };
}

export async function logoutSession() {
  clearSession();
  return { ok: true };
}

// Self-service registration. In the SPA there is no email server, so a new account is
// created already verified (a Member awaiting Super Admin membership approval).
export async function registerAccount({ data } = {}) {
  if (!validatePasswordAgainstPolicy(data.password)) {
    throw Object.assign(new Error("Password does not meet the requirements."), {
      status: 400,
      code: "password_policy_violation",
    });
  }
  const email = data.email.toLowerCase();
  const settingsRes = await entities.PortalSetting.filter({ key: "site" }, { limit: 1 });
  const registrationEnabled = settingsRes.items?.[0]?.registration_enabled !== false;
  const inviteRes = await entities.PendingInvite.filter(
    { email: { $regex: `^${escapeRegex(email)}$`, $options: "i" } },
    { limit: 1 },
  );
  const invite = inviteRes.items?.[0];
  if (!registrationEnabled && !invite) {
    throw Object.assign(new Error("Registration is currently closed by UPAAC"), { status: 403 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    throw Object.assign(new Error("An account with this email already exists. Please log in."), { status: 409 });
  }

  const portalRole = invite && PORTAL_ROLES[invite.portal_role] ? invite.portal_role : "member";
  const user = await entities.User.create({
    email,
    password: data.password,
    full_name: data.full_name || invite?.full_name || "",
    role: portalRole === "super_admin" ? "admin" : "user",
    portal_role: invite ? portalRole : null,
    is_active: true,
    email_verified: true,
    membership_status: invite ? null : "pending",
  });
  if (invite) await entities.PendingInvite.delete(invite.id);
  setSession(user.id);
  return { ok: true, email, user: sanitize(user) };
}

export async function requestPasswordReset({ data } = {}) {
  // No email in the SPA; always report success so the UI flow is unchanged.
  await findUserByEmail(data.email);
  return { ok: true };
}

// Resets by email (the SPA has no signed tokens). The reset page passes the email as
// the token so the flow keeps working locally.
export async function resetPasswordWithToken({ data } = {}) {
  if (!validatePasswordAgainstPolicy(data.newPassword)) {
    throw Object.assign(new Error("Password does not meet the requirements."), {
      status: 400,
      code: "password_policy_violation",
    });
  }
  const email = String(data.resetToken || "").toLowerCase();
  const user = await findUserByEmail(email);
  if (!user) {
    throw Object.assign(new Error("This password reset link is invalid or has expired."), { status: 400 });
  }
  await entities.User.update(user.id, { password: data.newPassword });
  return { ok: true };
}
