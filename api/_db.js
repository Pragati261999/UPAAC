// Postgres access for the serverless CRUD API (Neon / Vercel Postgres).
// A single generic `records` table holds every collection as a JSONB document,
// so no per-entity schema or migration is needed. On first use the table is
// created and seeded from the bundled db.json.
//
// Uses Neon's serverless HTTP driver (no connection pool / WebSocket needed),
// which is well suited to short-lived serverless function invocations.

import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

// Read the seed at runtime from a path traced relative to this module. This
// avoids JSON import-attribute syntax so it works on any Node 18+ runtime, and
// @vercel/nft bundles db.json alongside the function.
const seed = JSON.parse(readFileSync(new URL("../db.json", import.meta.url), "utf8"));

// Thrown when no database is configured, so the API can answer 503 (not 500).
export class DbNotConfiguredError extends Error {
  constructor() {
    super("Database is not configured. Connect a Neon/Postgres store and set DATABASE_URL.");
    this.name = "DbNotConfiguredError";
  }
}

let sql;

function getSql() {
  if (!sql) {
    const connectionString =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.POSTGRES_URL_NON_POOLING;
    if (!connectionString) throw new DbNotConfiguredError();
    sql = neon(connectionString);
  }
  return sql;
}

// Normalised query helper: always returns { rows: [...] }.
// The Neon HTTP driver returned by neon() is called as an ordinary function —
// sql(text, params) — it has no `.query()` method (that is on Pool/Client).
export async function query(text, params = []) {
  const result = await getSql()(text, params);
  const rows = Array.isArray(result) ? result : (result?.rows ?? []);
  return { rows };
}

let seededPromise;

export function ensureSeeded() {
  if (!seededPromise) {
    seededPromise = doSeed().catch((err) => {
      seededPromise = undefined; // allow a later retry (e.g. once the DB is connected)
      throw err;
    });
  }
  return seededPromise;
}

async function doSeed() {
  await query(`
    CREATE TABLE IF NOT EXISTS records (
      id TEXT PRIMARY KEY,
      collection TEXT NOT NULL,
      data JSONB NOT NULL,
      created_date TIMESTAMPTZ,
      updated_date TIMESTAMPTZ
    )
  `);
  await query(`CREATE INDEX IF NOT EXISTS records_collection_idx ON records (collection)`);

  const { rows } = await query(`SELECT COUNT(*)::int AS n FROM records`);
  if (rows[0]?.n > 0) return; // already seeded

  for (const [collection, items] of Object.entries(seed || {})) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const created = item.created_date || new Date().toISOString();
      const updated = item.updated_date || created;
      await query(
        `INSERT INTO records (id, collection, data, created_date, updated_date)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [String(item.id), collection, JSON.stringify(item), created, updated],
      );
    }
  }
}

export const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
