// In-browser data store used when no REST API is configured (e.g. the static
// Vercel deployment). The bundled db.json is seeded into localStorage on first
// load, and every create/update/delete is persisted back to localStorage — so
// the whole portal works as a pure static site with no backend server.
//
// Note: data lives in each visitor's own browser; it is not shared across
// devices or users. Point VITE_API_URL at a real REST backend for shared data.

import seed from "../../db.json";

const KEY = "upaac:db";
const COLLECTIONS = [
  "users",
  "members",
  "activities",
  "content_items",
  "announcements",
  "subscribers",
  "contact_messages",
  "pending_invites",
  "portal_settings",
  "activity_logs",
];

function clone(value) {
  return typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function seededDb() {
  const initial = {};
  for (const c of COLLECTIONS) initial[c] = clone(seed[c] ?? []);
  return initial;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Make sure every known collection exists even if the seed grew later.
      for (const c of COLLECTIONS) if (!Array.isArray(parsed[c])) parsed[c] = clone(seed[c] ?? []);
      return parsed;
    }
  } catch {
    /* corrupt storage — fall through to a fresh seed */
  }
  const fresh = seededDb();
  save(fresh);
  return fresh;
}

function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full or unavailable — ignore, keeps working for the session */
  }
}

function notFound() {
  return Object.assign(new Error("Not found"), { status: 404 });
}

export const localStore = {
  getAll(collection) {
    return (load()[collection] ?? []).map((r) => ({ ...r }));
  },
  getOne(collection, id) {
    const row = (load()[collection] ?? []).find((r) => String(r.id) === String(id));
    if (!row) throw notFound();
    return { ...row };
  },
  create(collection, body) {
    const db = load();
    if (!Array.isArray(db[collection])) db[collection] = [];
    db[collection].push({ ...body });
    save(db);
    return { ...body };
  },
  patch(collection, id, patch) {
    const db = load();
    const list = db[collection] ?? [];
    const idx = list.findIndex((r) => String(r.id) === String(id));
    if (idx === -1) throw notFound();
    list[idx] = { ...list[idx], ...patch };
    save(db);
    return { ...list[idx] };
  },
  remove(collection, id) {
    const db = load();
    const list = db[collection] ?? [];
    const idx = list.findIndex((r) => String(r.id) === String(id));
    if (idx !== -1) {
      list.splice(idx, 1);
      save(db);
    }
    return null;
  },
  // Wipe local changes and reseed from the bundled db.json.
  reset() {
    const fresh = seededDb();
    save(fresh);
    return fresh;
  },
};
