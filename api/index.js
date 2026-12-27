// json-server-compatible REST API backed by Postgres (Neon).
//
// All /api/* requests are funnelled here by a rewrite in vercel.json
//   { "source": "/api/(.*)", "destination": "/api/index?__path=$1" }
// so routing does not depend on filesystem catch-all behaviour. The original
// sub-path arrives as the __path query value (e.g. "members", "members/42",
// "auth/login").
//
//   POST   /api/auth/login        -> verify credentials server-side, return a
//                                    sanitized user (no secret fields ever leave
//                                    the server)
//   GET    /api/:collection        -> array of records
//   GET    /api/:collection/:id    -> one record (404 if missing)
//   POST   /api/:collection        -> create (id/timestamps filled if absent)
//   PATCH  /api/:collection/:id     -> shallow-merge patch, returns merged record
//   DELETE /api/:collection/:id     -> 204
//
// Secret fields (password / password_hash) are stripped from every response.
// Credentials are only ever checked inside this server, never returned.

import { DbNotConfiguredError, ensureSeeded, query, uid } from "./_db.js";

const COLLECTIONS = new Set([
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
]);

const SECRET_FIELDS = ["password", "password_hash"];

// Remove secret fields before anything leaves the server.
function publicRecord(data) {
  if (!data || typeof data !== "object") return data;
  const clean = { ...data };
  for (const field of SECRET_FIELDS) delete clean[field];
  return clean;
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

// Resolve the request's /api sub-path into segments, from either the rewrite's
// __path query value or (as a fallback) the raw URL.
function pathSegments(req) {
  let raw = req.query?.__path;
  if (Array.isArray(raw)) raw = raw.join("/");
  if (!raw) {
    const url = req.url || "";
    raw = url.split("?")[0].replace(/^\/api\/?/, "");
  }
  return String(raw)
    .split("/")
    .map((s) => decodeURIComponent(s))
    .filter(Boolean);
}

export default async function handler(req, res) {
  try {
    const segments = pathSegments(req);
    await ensureSeeded();

    // --- Server-side login: POST /api/auth/login -------------------------
    if (segments[0] === "auth" && segments[1] === "login") {
      if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
      }
      const { email, password } = parseBody(req);
      const { rows } = await query(
        `SELECT data FROM records
           WHERE collection = 'users' AND lower(data->>'email') = lower($1)
           LIMIT 1`,
        [String(email || "")],
      );
      const account = rows[0]?.data;
      if (!account || account.password !== password) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      if (account.email_verified === false) {
        return res.status(403).json({ error: "Please verify your email address before signing in." });
      }
      return res.status(200).json({ user: publicRecord(account) });
    }

    // --- Generic collection CRUD ----------------------------------------
    const [collection, id] = segments;
    if (!collection || !COLLECTIONS.has(collection)) {
      return res.status(404).json({ error: "Unknown collection" });
    }

    // GET list
    if (req.method === "GET" && !id) {
      const { rows } = await query(
        `SELECT data FROM records WHERE collection = $1 ORDER BY created_date ASC NULLS LAST`,
        [collection],
      );
      return res.status(200).json(rows.map((r) => publicRecord(r.data)));
    }

    // GET one
    if (req.method === "GET" && id) {
      const { rows } = await query(
        `SELECT data FROM records WHERE collection = $1 AND id = $2`,
        [collection, id],
      );
      if (!rows.length) return res.status(404).json({ error: "Not found" });
      return res.status(200).json(publicRecord(rows[0].data));
    }

    // CREATE
    if (req.method === "POST" && !id) {
      const body = parseBody(req);
      const now = new Date().toISOString();
      const record = { ...body };
      if (record.id == null) record.id = uid();
      record.id = String(record.id);
      record.created_date = record.created_date || now;
      record.updated_date = now;
      await query(
        `INSERT INTO records (id, collection, data, created_date, updated_date)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_date = EXCLUDED.updated_date`,
        [record.id, collection, JSON.stringify(record), record.created_date, record.updated_date],
      );
      return res.status(201).json(publicRecord(record));
    }

    // UPDATE (shallow merge)
    if ((req.method === "PATCH" || req.method === "PUT") && id) {
      const patch = parseBody(req);
      const { rows } = await query(
        `SELECT data FROM records WHERE collection = $1 AND id = $2`,
        [collection, id],
      );
      if (!rows.length) return res.status(404).json({ error: "Not found" });
      const now = new Date().toISOString();
      const merged = { ...rows[0].data, ...patch, id: String(id), updated_date: now };
      await query(
        `UPDATE records SET data = $3, updated_date = $4 WHERE collection = $1 AND id = $2`,
        [collection, id, JSON.stringify(merged), now],
      );
      return res.status(200).json(publicRecord(merged));
    }

    // DELETE
    if (req.method === "DELETE" && id) {
      await query(`DELETE FROM records WHERE collection = $1 AND id = $2`, [collection, id]);
      return res.status(204).end();
    }

    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    if (err instanceof DbNotConfiguredError) {
      return res.status(503).json({ error: err.message });
    }
    console.error("[api] error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
