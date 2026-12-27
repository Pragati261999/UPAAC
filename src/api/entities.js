// JSON CRUD client. Replaces the Base44 server-side entity layer with calls to a
// local json-server REST API (see db.json + `npm run api`). The query / sort /
// pagination semantics mirror what the original server functions relied on, so the
// rest of the app keeps working unchanged.

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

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
  const all = () => http(`/${collection}`);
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
      return http(`/${collection}/${encodeURIComponent(id)}`);
    },
    async create(body) {
      const now = new Date().toISOString();
      return http(`/${collection}`, {
        method: "POST",
        body: JSON.stringify({ id: uid(), created_date: now, updated_date: now, ...body }),
      });
    },
    async update(id, patch) {
      return http(`/${collection}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ ...patch, updated_date: new Date().toISOString() }),
      });
    },
    async delete(id) {
      return http(`/${collection}/${encodeURIComponent(id)}`, { method: "DELETE" });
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
