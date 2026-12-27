// Client-side session store. The original app kept the session in an http-only
// cookie resolved on the server; a pure SPA keeps the signed-in user's id in
// localStorage and resolves the full user record from the JSON API on demand.

import { entities } from "@/api/entities";

const SESSION_KEY = "upaac:session";

export function getSessionUserId() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw).userId : null;
  } catch {
    return null;
  }
}

export function setSession(userId) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }));
  } catch {
    /* ignore */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

function sanitize(user) {
  if (!user) return null;
  const { password: _pw, password_hash: _ph, ...rest } = user;
  return rest;
}

// The signed-in user record (without the password), or null.
export async function getCurrentUser() {
  const id = getSessionUserId();
  if (!id) return null;
  try {
    return sanitize(await entities.User.get(id));
  } catch {
    clearSession();
    return null;
  }
}

export { sanitize };
