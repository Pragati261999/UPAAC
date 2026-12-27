// JSON CRUD client. Replaces the Base44 server-side entity layer.
//
// Two interchangeable backends, chosen at build time:
//   • If VITE_API_URL is set  -> talk REST to a json-server (local `npm run dev`).
//   • If it is NOT set         -> use an in-browser localStorage store seeded from
//                                 db.json (the static Vercel deployment). No server.
//
// The query / sort / pagination semantics mirror what the original server
// functions relied on, so the rest of the app keeps working unchanged either way.

import { localStore } from "./local-store";

const API = import.meta.env.VITE_API_URL;

// Exposed so the auth layer can call dedicated server routes (e.g. /auth/login)
// when a real REST backend is configured, instead of comparing credentials in
// the browser.
export const API_BASE = API || null;
export const usingRemoteApi = Boolean(API);

async function http(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) {
    throw Object.assign(new Error(`Request failed: ${res.status}`), { status: res.status });
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

const enc = encodeURIComponent;

// Low-level transport: REST when an API URL is configured, otherwise localStorage.
const backend = API
  ? {
      getAll: (c) => http(`/${c}`),
      getOne: (c, id) => http(`/${c}/${enc(id)}`),
      create: (c, body) => http(`/${c}`, { method: "POST", body: JSON.stringify(body) }),
      patch: (c, id, p) => http(`/${c}/${enc(id)}`, { method: "PATCH", body: JSON.stringify(p) }),
      remove: (c, id) => http(`/${c}/${enc(id)}`, { method: "DELETE" }),
    }
  : {
      getAll: async (c) => localStore.getAll(c),
      getOne: async (c, id) => localStore.getOne(c, id),
      create: async (c, body) => localStore.create(c, body),
      patch: async (c, id, p) => localStore.patch(c, id, p),
      remove: async (c, id) => localStore.remove(c, id),
    };

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

/* ---- Base44-style query evaluation (client-side) ---------------------- */

function matchCondition(fieldValue, cond) {
  if (cond && typeof cond === "object" && !Array.isArray(cond)) {
    if ("$regex" in cond) {
      const flags = cond.$options?.includes("i") ? "i" : "";
      let haystack = fieldValue;
      if (Array.isArray(haystack)) haystack = haystack.join(" ");
      try {
        return new RegExp(cond.$regex, flags).test(String(haystack ?? ""));
      } catch {
        return false;
      }
    }
    if ("$in" in cond) return cond.$in.includes(fieldValue);
    if ("$ne" in cond) return fieldValue !== cond.$ne;
    return false;
  }
  if (Array.isArray(fieldValue)) return fieldValue.includes(cond);
  return fieldValue === cond;
}

function matchQuery(row, query) {
  if (!query) return true;
  for (const [key, cond] of Object.entries(query)) {
    if (key === "$or") {
      if (!Array.isArray(cond) || !cond.some((sub) => matchQuery(row, sub))) return false;
      continue;
    }
    if (!matchCondition(row[key], cond)) return false;
  }
  return true;
}

function sortRows(rows, sort) {
  if (!sort) return rows;
  const desc = sort.startsWith("-");
  const key = desc ? sort.slice(1) : sort;
  return [...rows].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function paginate(rows, limit, cursor) {
  const start = cursor ? Number.parseInt(cursor, 10) || 0 : 0;
  const lim = typeof limit === "number" ? limit : rows.length;
  const page = rows.slice(start, start + lim);
  const nextStart = start + lim;
  const next_cursor = nextStart < rows.length ? String(nextStart) : null;
  return { items: page, next_cursor, total: rows.length };
}

function makeEntity(collection) {
  const all = () => backend.getAll(collection);
  return {
    async list({ sort, limit, cursor } = {}) {
      return paginate(sortRows(await all(), sort), limit, cursor);
    },
    async filter(query, { sort, limit, cursor } = {}) {
      const rows = (await all()).filter((r) => matchQuery(r, query));
      return paginate(sortRows(rows, sort), limit, cursor);
    },
    async count(query) {
      const rows = await all();
      if (query && Object.keys(query).length) return rows.filter((r) => matchQuery(r, query)).length;
      return rows.length;
    },
    async get(id) {
      return backend.getOne(collection, id);
    },
    async create(body) {
      const now = new Date().toISOString();
      return backend.create(collection, { id: uid(), created_date: now, updated_date: now, ...body });
    },
    async update(id, patch) {
      return backend.patch(collection, id, { ...patch, updated_date: new Date().toISOString() });
    },
    async delete(id) {
      return backend.remove(collection, id);
    },
  };
}

export const entities = {
  User: makeEntity("users"),
  Member: makeEntity("members"),
  Activity: makeEntity("activities"),
  ContentItem: makeEntity("content_items"),
  Announcement: makeEntity("announcements"),
  Subscriber: makeEntity("subscribers"),
  ContactMessage: makeEntity("contact_messages"),
  PendingInvite: makeEntity("pending_invites"),
  PortalSetting: makeEntity("portal_settings"),
  ActivityLog: makeEntity("activity_logs"),
};
