import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import type { Check } from "./eligibility";
import type { Attachment } from "./documents";

export type AppStatus = "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";

export type Application = {
  id: string;
  person_id: string;
  person_name: string;
  person_name_km: string;
  service_id: string;
  provider_id: string;
  status: AppStatus;
  score: number;
  checks: Check[];
  motivation: string;
  consent_id: string;
  reviewer_id: string | null;
  reviewer_note: string | null;
  created_at: string;
  reviewed_at: string | null;
  decided_at: string | null;
};

// One connection per server process; dev hot-reload would otherwise open a new one per edit.
const g = globalThis as unknown as { __sldb?: DatabaseSync };
let ready: DatabaseSync | undefined;
// Serverless hosts (Netlify) only allow writes under /tmp, so the host sets DATA_DIR.
export const DATA_DIR = process.env.DATA_DIR ?? "data";

function db() {
  if (ready) return ready;
  mkdirSync(DATA_DIR, { recursive: true });
  const d = g.__sldb ?? new DatabaseSync(`${DATA_DIR}/scholarlink.db`);
  d.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL,
      person_name TEXT NOT NULL,
      person_name_km TEXT NOT NULL,
      service_id TEXT NOT NULL,
      provider_id TEXT NOT NULL,
      status TEXT NOT NULL,
      score INTEGER NOT NULL,
      checks_json TEXT NOT NULL,
      motivation TEXT NOT NULL,
      consent_id TEXT NOT NULL,
      reviewer_id TEXT,
      reviewer_note TEXT,
      created_at TEXT NOT NULL,
      reviewed_at TEXT,
      decided_at TEXT,
      UNIQUE (person_id, service_id)
    );
    CREATE TABLE IF NOT EXISTS application_documents (
      application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      slot TEXT NOT NULL,
      name TEXT NOT NULL,
      mime TEXT NOT NULL,
      content BLOB NOT NULL,
      PRIMARY KEY (application_id, slot)
    );
    CREATE TABLE IF NOT EXISTS consents (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL,
      granted_at TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT NOT NULL,
      role TEXT NOT NULL,
      subject_id TEXT,
      path TEXT NOT NULL,
      purpose TEXT NOT NULL,
      consent_id TEXT,
      status_code INTEGER NOT NULL,
      at TEXT NOT NULL
    );
    -- One file per person per slot: "photo", or a check key for proof the student sends for a missing record.
    CREATE TABLE IF NOT EXISTS uploads (
      person_id TEXT NOT NULL,
      slot TEXT NOT NULL,
      file TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      name TEXT NOT NULL,
      at TEXT NOT NULL,
      PRIMARY KEY (person_id, slot)
    );
  `);
  g.__sldb = d;
  ready = d;
  return d;
}

type Row = Omit<Application, "checks"> & { checks_json: string };
const toApp = (r: Row | undefined): Application | null =>
  r ? { ...r, checks: JSON.parse(r.checks_json) as Check[] } : null;

export function saveConsent(id: string, person: string, expires: number) {
  db().prepare("INSERT INTO consents (id, person_id, granted_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(id, person, new Date().toISOString(), expires);
  logAudit({ actorId: person, subjectId: person, role: "STUDENT", path: "/ScholarLink/consent", purpose: "CONSENT", consentId: id, status: 201 });
}

export function hasConsent(id: string, person: string) {
  return !!db().prepare("SELECT 1 FROM consents WHERE id = ? AND person_id = ? AND expires_at > ?")
    .get(id, person, Math.floor(Date.now() / 1000));
}

export function logAudit(e: { actorId: string; role: string; subjectId: string | null; path: string; purpose: string; consentId: string | null; status: number }) {
  db()
    .prepare("INSERT INTO audit_log (actor_id, role, subject_id, path, purpose, consent_id, status_code, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(e.actorId, e.role, e.subjectId, e.path, e.purpose, e.consentId, e.status, new Date().toISOString());
}

/** Returns the new id, or the existing one if this person already applied to this programme. */
export function createApplication(a: {
  personId: string; personName: string; personNameKm: string;
  serviceId: string; providerId: string;
  score: number; checks: Check[]; motivation: string; consentId: string;
  documents: Attachment[];
}): { id: string; existed: boolean } {
  const d = db();
  const id = randomUUID();
  d.exec("BEGIN IMMEDIATE");
  try {
    const existing = d.prepare("SELECT id FROM applications WHERE person_id = ? AND service_id = ?")
      .get(a.personId, a.serviceId) as { id: string } | undefined;
    if (existing) {
      d.exec("COMMIT");
      return { id: existing.id, existed: true };
    }
    d.prepare(`INSERT INTO applications (id, person_id, person_name, person_name_km, service_id, provider_id, status, score, checks_json, motivation, consent_id, created_at)
               VALUES (?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, ?, ?, ?, ?)`)
      .run(id, a.personId, a.personName, a.personNameKm, a.serviceId, a.providerId, a.score, JSON.stringify(a.checks), a.motivation, a.consentId, new Date().toISOString());
    for (const doc of a.documents) {
      d.prepare("INSERT INTO application_documents (application_id, slot, name, mime, content) VALUES (?, ?, ?, ?, ?)")
        .run(id, doc.key, doc.name, doc.mime, doc.bytes);
    }
    if (a.documents.length) {
      logAudit({ actorId: a.personId, role: "STUDENT", subjectId: a.personId, path: `/ScholarLink/${id}`, purpose: "DOCUMENT_SUBMIT", consentId: a.consentId, status: 201 });
    }
    d.exec("COMMIT");
    return { id, existed: false };
  } catch (error) {
    d.exec("ROLLBACK");
    throw error;
  }
}

export function listDocuments(id: string) {
  return db().prepare("SELECT slot AS key, name FROM application_documents WHERE application_id = ? ORDER BY rowid")
    .all(id) as Pick<Attachment, "key" | "name">[];
}

export function getDocument(id: string, slot: string) {
  return db().prepare("SELECT mime, content AS bytes FROM application_documents WHERE application_id = ? AND slot = ?")
    .get(id, slot) as Pick<Attachment, "mime" | "bytes"> | undefined;
}

export function getApplication(id: string) {
  return toApp(db().prepare("SELECT * FROM applications WHERE id = ?").get(id) as Row | undefined);
}

export function listApplicationsForPerson(personId: string) {
  return (db().prepare("SELECT * FROM applications WHERE person_id = ? ORDER BY created_at DESC").all(personId) as Row[]).map((r) => toApp(r)!);
}

/** A reviewer's queue: only their institution's applications, open ones first, best score first. */
export function listApplicationsForProvider(providerId: string) {
  const rows = db()
    .prepare("SELECT * FROM applications WHERE provider_id = ? ORDER BY CASE WHEN status IN ('SUBMITTED','UNDER_REVIEW') THEN 0 ELSE 1 END, score DESC, created_at")
    .all(providerId);
  return (rows as Row[]).map((r) => toApp(r)!);
}

export function markUnderReview(id: string, reviewerId: string) {
  db()
    .prepare("UPDATE applications SET status = 'UNDER_REVIEW', reviewer_id = ?, reviewed_at = ? WHERE id = ? AND status = 'SUBMITTED'")
    .run(reviewerId, new Date().toISOString(), id);
}

/** Only an undecided application can be decided; returns false if it was already decided. */
export function decideApplication(id: string, reviewerId: string, status: "APPROVED" | "REJECTED", note: string) {
  const now = new Date().toISOString();
  const r = db()
    .prepare(`UPDATE applications SET status = ?, reviewer_id = ?, reviewer_note = ?, decided_at = ?, reviewed_at = COALESCE(reviewed_at, ?)
              WHERE id = ? AND status IN ('SUBMITTED','UNDER_REVIEW')`)
    .run(status, reviewerId, note || null, now, now, id);
  return r.changes === 1;
}

/** The student's own "who looked at my data" log. */
export function listAuditForPerson(personId: string, limit = 20) {
  return db()
    .prepare("SELECT actor_id, role, path, purpose, consent_id, status_code, at FROM audit_log WHERE subject_id = ? ORDER BY id DESC LIMIT ?")
    .all(personId, limit) as { actor_id: string; role: string; path: string; purpose: string; consent_id: string | null; status_code: number; at: string }[];
}

export type Upload = { person_id: string; slot: string; file: string; mime: string; size: number; name: string; at: string };

/** Records the new file and returns the one it replaced, so the caller can delete it from disk. */
export function putUpload(u: Omit<Upload, "at">): string | null {
  const old = getUpload(u.person_id, u.slot);
  db().prepare(
    `INSERT INTO uploads (person_id, slot, file, mime, size, name, at) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (person_id, slot) DO UPDATE SET file = excluded.file, mime = excluded.mime, size = excluded.size, name = excluded.name, at = excluded.at`,
  ).run(u.person_id, u.slot, u.file, u.mime, u.size, u.name, new Date().toISOString());
  return old?.file ?? null;
}

export function getUpload(personId: string, slot: string) {
  return (db().prepare("SELECT * FROM uploads WHERE person_id = ? AND slot = ?").get(personId, slot) as Upload | undefined) ?? null;
}

export function listUploads(personId: string) {
  return db().prepare("SELECT * FROM uploads WHERE person_id = ?").all(personId) as Upload[];
}

/** URL of a student's photo, versioned so a new upload shows at once. Reviewers address the applicant by id. */
export function photoUrl(personId: string, asReviewer = false) {
  const u = getUpload(personId, "photo");
  if (!u) return null;
  const q = new URLSearchParams({ ...(asReviewer ? { person: personId } : {}), v: u.at });
  return `/files/photo?${q}`;
}
