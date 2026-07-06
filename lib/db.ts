import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

// ---------------------------------------------------------------------------
// DATABASE LAYER
//
// Local development: Node's built-in SQLite (zero external dependencies).
// Production: swap this file's connection logic for PostgreSQL
// (Supabase or Neon) as described in the architecture blueprint — the
// table shapes below map directly onto the Applications / Admin_Users /
// Access_Logs tables in that document. Nothing in the API routes needs to
// change if you keep the same function names (getDb, insertApplication, etc).
// ---------------------------------------------------------------------------

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "riveroak.db");

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;

  db = new DatabaseSync(DB_PATH);

  // Applications — every submission from the public application form
  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      business_name TEXT NOT NULL,
      annual_revenue TEXT NOT NULL,
      years_operating TEXT NOT NULL,
      primary_challenge TEXT NOT NULL,
      success_vision TEXT NOT NULL,
      prior_advisors TEXT,
      contact_email TEXT NOT NULL,
      ip_address TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      submitted_at TEXT NOT NULL
    )
  `);

  // Access logs — every notable security-relevant event (submissions,
  // rejected submissions, admin login attempts). This is the early-warning
  // system referenced in the architecture doc.
  db.exec(`
    CREATE TABLE IF NOT EXISTS access_logs (
      id TEXT PRIMARY KEY,
      ip_address TEXT,
      action TEXT NOT NULL,
      detail TEXT,
      created_at TEXT NOT NULL
    )
  `);

  return db;
}

export function logEvent(ipAddress: string, action: string, detail?: string) {
  const database = getDb();
  const stmt = database.prepare(
    `INSERT INTO access_logs (id, ip_address, action, detail, created_at) VALUES (?, ?, ?, ?, ?)`
  );
  stmt.run(crypto.randomUUID(), ipAddress, action, detail ?? null, new Date().toISOString());
}

export function insertApplication(data: {
  businessName: string;
  annualRevenue: string;
  yearsOperating: string;
  primaryChallenge: string;
  successVision: string;
  priorAdvisors?: string;
  contactEmail: string;
  ipAddress: string;
}) {
  const database = getDb();
  const id = crypto.randomUUID();
  const stmt = database.prepare(`
    INSERT INTO applications
      (id, business_name, annual_revenue, years_operating, primary_challenge, success_vision, prior_advisors, contact_email, ip_address, status, submitted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)
  `);
  stmt.run(
    id,
    data.businessName,
    data.annualRevenue,
    data.yearsOperating,
    data.primaryChallenge,
    data.successVision,
    data.priorAdvisors ?? "",
    data.contactEmail,
    data.ipAddress,
    new Date().toISOString()
  );
  return id;
}

export function getRecentSubmissionCount(ipAddress: string, sinceMs: number): number {
  const database = getDb();
  const cutoff = new Date(Date.now() - sinceMs).toISOString();
  const row = database
    .prepare(
      `SELECT COUNT(*) as count FROM applications WHERE ip_address = ? AND submitted_at > ?`
    )
    .get(ipAddress, cutoff) as { count: number };
  return row?.count ?? 0;
}

export function listApplications() {
  const database = getDb();
  return database
    .prepare(`SELECT * FROM applications ORDER BY submitted_at DESC`)
    .all();
}

export function listRecentLogs(limit = 50) {
  const database = getDb();
  return database
    .prepare(`SELECT * FROM access_logs ORDER BY created_at DESC LIMIT ?`)
    .all(limit);
}
