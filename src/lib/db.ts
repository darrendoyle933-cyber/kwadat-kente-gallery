import "server-only";
import fs from "node:fs";
import path from "node:path";
import seedDb from "../../data/db.json";
import type { AuditEntry, CollectionName, DbShape, ID } from "./types";

// ADR-001: file-backed JSON store (data/db.json) behind this server-only
// repository module. In-memory cache + atomic write (tmp file + rename),
// write queue so concurrent writes serialise. All reads/writes go through
// Next.js route handlers / server actions / server components — this module
// is NEVER imported by client components. Replace with Postgres before
// production; the repository interface is shaped so the swap is localised here.
//
// ADR-001 addendum (2026-12-09, digest 1751152695): Next.js file tracing
// (nft) does NOT follow the dynamic fs read of data/db.json, so the file is
// only bundled into some serverless functions (the API routes) and missing
// from others (all pages + admin/customer layouts). A missing file used to
// throw ENOENT and crash the whole page with "Application error" — that is
// what took down /admin/overview live. The seed JSON is therefore imported
// statically as well: webpack bundles it into every server chunk that
// imports this module, and readDb() falls back to that bundled seed when
// the file is absent. Disk-first behaviour is unchanged where the file IS
// present; where it is not, the app boots on pristine seed data and keeps
// mutations in memory for that instance only (same demo-only semantics as
// the read-only-filesystem fallback in persist()).

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let cache: DbShape | null = null;
let writeQueue: Promise<void> = Promise.resolve();
let persistWarned = false;
let seedFallbackWarned = false;

export function readDb(): DbShape {
  if (cache) return cache;
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    cache = JSON.parse(raw) as DbShape;
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code !== "ENOENT") throw e;
    // File not bundled into this serverless function (see ADR-001
    // addendum): boot from the seed data bundled into this chunk instead
    // of crashing the page. Deep-copy so mutations never touch the import.
    if (!seedFallbackWarned) {
      seedFallbackWarned = true;
      console.warn(
        "[db] data/db.json not in this function's bundle — running on bundled seed data",
      );
    }
    cache = JSON.parse(JSON.stringify(seedDb)) as DbShape;
  }
  return cache;
}

function persist(db: DbShape): Promise<void> {
  cache = db;
  try {
    const tmp = `${DB_PATH}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf-8");
    fs.renameSync(tmp, DB_PATH);
  } catch (e) {
    // Read-only filesystem (e.g. Vercel serverless): keep the mutation in
    // memory for this instance only. Data resets on cold start and is not
    // shared across instances — demo-only behaviour, see ADR-001.
    if (!persistWarned) {
      persistWarned = true;
      console.warn("[db] disk persist failed — running in-memory only:", (e as Error).message);
    }
  }
  return Promise.resolve();
}

/** Run a mutation against the store, serialised through the write queue. */
export function mutate<T>(fn: (db: DbShape) => T): Promise<T> {
  const run = writeQueue.then(() => {
    const db = readDb();
    const result = fn(db);
    return persist(db).then(() => result);
  });
  // Keep the queue alive even if one mutation throws.
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function getCollection<K extends CollectionName>(name: K): DbShape[K] {
  return readDb()[name];
}

export function findById<K extends CollectionName>(
  name: K,
  id: ID,
): DbShape[K][number] | undefined {
  const col = readDb()[name] as unknown as { id: ID }[];
  return col.find((row) => row.id === id) as DbShape[K][number] | undefined;
}

export function nextRef(db: DbShape, kind: string, prefix: string): string {
  const year = new Date().getFullYear();
  const n = (db.counters[kind] ?? 0) + 1;
  db.counters[kind] = n;
  return `${prefix}-${year}-${String(n).padStart(6, "0")}`;
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function audit(
  db: DbShape,
  entry: Omit<AuditEntry, "id" | "createdAt">,
): AuditEntry {
  const row: AuditEntry = {
    id: uid("au"),
    createdAt: nowIso(),
    ...entry,
  };
  db.auditLog.unshift(row);
  return row;
}

export function notify(
  db: DbShape,
  item: Omit<import("./types").NotificationItem, "id" | "read" | "createdAt">,
): void {
  db.notifications.unshift({
    id: uid("nt"),
    read: false,
    createdAt: nowIso(),
    ...item,
  });
}
