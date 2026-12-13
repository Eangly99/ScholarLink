import "server-only";
import { getDatabase } from "@netlify/database";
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

// Netlify Database (Postgres), shared by every server instance. Schema: netlify/database/migrations.
// Locally, `netlify dev` starts a database and sets NETLIFY_DB_URL; any Postgres URL there also works.
type Client = { query(text: string, params?: unknown[]): Promise<{ rows: unknown[] }>; release(): void };
type Pool = Pick<Client, "query"> & { connect(): Promise<Client> };
// getDatabase() opens a new pool per call; keep one per process (and across dev hot reloads).
const g = globalThis as unknown as { __slpool?: Pool };
const pool = () => (g.__slpool ??= getDatabase().pool as unknown as Pool);

async function q<T>(text: string, params: unknown[] = []) {
  return (await pool().query(text, params)).rows as T[];
}

export async function saveConsent(id: string, person: string, expires: number) {
  await q("INSERT INTO consents (id, person_id, granted_at, expires_at) VALUES ($1, $2, $3, $4)", [id, person, new Date().toISOString(), expires]);
  await logAudit({ actorId: person, subjectId: person, role: "STUDENT", path: "/ScholarLink/consent", purpose: "CONSENT", consentId: id, status: 201 });
}

export async function hasConsent(id: string, person: string) {
  return (await q("SELECT 1 FROM consents WHERE id = $1 AND person_id = $2 AND expires_at > $3", [id, person, Math.floor(Date.now() / 1000)])).length > 0;
}

export async function logAudit(e: { actorId: string; role: string; subjectId: string | null; path: string; purpose: string; consentId: string | null; status: number }) {
  await q(
    "INSERT INTO audit_log (actor_id, role, subject_id, path, purpose, consent_id, status_code, at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
    [e.actorId, e.role, e.subjectId, e.path, e.purpose, e.consentId, e.status, new Date().toISOString()],
  );
}

/** Returns the new id, or the existing one if this person already applied to this programme. */
export async function createApplication(a: {
  personId: string; personName: string; personNameKm: string;
  serviceId: string; providerId: string;
  score: number; checks: Check[]; motivation: string; consentId: string;
  documents: Attachment[];
}): Promise<{ id: string; existed: boolean }> {
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    const inserted = (await c.query(
      `INSERT INTO applications (id, person_id, person_name, person_name_km, service_id, provider_id, status, score, checks, motivation, consent_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'SUBMITTED', $7, $8, $9, $10, $11)
       ON CONFLICT (person_id, service_id) DO NOTHING RETURNING id`,
      [randomUUID(), a.personId, a.personName, a.personNameKm, a.serviceId, a.providerId, a.score, JSON.stringify(a.checks), a.motivation, a.consentId, new Date().toISOString()],
    )).rows[0] as { id: string } | undefined;
    if (!inserted) {
      await c.query("ROLLBACK");
      const [existing] = await q<{ id: string }>("SELECT id FROM applications WHERE person_id = $1 AND service_id = $2", [a.personId, a.serviceId]);
      return { id: existing.id, existed: true };
    }
    for (const doc of a.documents) {
      await c.query("INSERT INTO application_documents (application_id, slot, name, mime, content) VALUES ($1, $2, $3, $4, $5)",
        [inserted.id, doc.key, doc.name, doc.mime, Buffer.from(doc.bytes)]);
    }
    await c.query("COMMIT");
    if (a.documents.length) {
      await logAudit({ actorId: a.personId, role: "STUDENT", subjectId: a.personId, path: `/ScholarLink/${inserted.id}`, purpose: "DOCUMENT_SUBMIT", consentId: a.consentId, status: 201 });
    }
    return { id: inserted.id, existed: false };
  } catch (error) {
    await c.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    c.release();
  }
}

export async function listDocuments(id: string) {
  return q<Pick<Attachment, "key" | "name">>("SELECT slot AS key, name FROM application_documents WHERE application_id = $1 ORDER BY position", [id]);
}

export async function getDocument(id: string, slot: string) {
  const [d] = await q<Pick<Attachment, "mime" | "bytes">>("SELECT mime, content AS bytes FROM application_documents WHERE application_id = $1 AND slot = $2", [id, slot]);
  return d;
}

export async function getApplication(id: string) {
  const [a] = await q<Application>("SELECT * FROM applications WHERE id = $1", [id]);
  return a ?? null;
}

export async function listApplicationsForPerson(personId: string) {
  return q<Application>("SELECT * FROM applications WHERE person_id = $1 ORDER BY created_at DESC", [personId]);
}

/** A reviewer's queue: only their institution's applications, open ones first, best score first. */
export async function listApplicationsForProvider(providerId: string) {
  return q<Application>(
    "SELECT * FROM applications WHERE provider_id = $1 ORDER BY CASE WHEN status IN ('SUBMITTED','UNDER_REVIEW') THEN 0 ELSE 1 END, score DESC, created_at",
    [providerId],
  );
}

export async function listProvidersWithApplications() {
  return new Set((await q<{ provider_id: string }>("SELECT DISTINCT provider_id FROM applications")).map((r) => r.provider_id));
}

/** Changes whenever an application this student or reviewer can see is created, opened or decided. */
export async function changeStamp(owner: "person_id" | "provider_id", id: string) {
  const [r] = await q<{ stamp: string }>(
    `SELECT count(*) || ':' || coalesce(max(greatest(created_at, coalesce(reviewed_at, ''), coalesce(decided_at, ''))), '') AS stamp
     FROM applications WHERE ${owner} = $1`,
    [id],
  );
  return r.stamp;
}

export async function markUnderReview(id: string, reviewerId: string) {
  await q("UPDATE applications SET status = 'UNDER_REVIEW', reviewer_id = $1, reviewed_at = $2 WHERE id = $3 AND status = 'SUBMITTED'", [reviewerId, new Date().toISOString(), id]);
}

/** Only an undecided application can be decided; returns false if it was already decided. */
export async function decideApplication(id: string, reviewerId: string, status: "APPROVED" | "REJECTED", note: string) {
  const now = new Date().toISOString();
  const rows = await q(
    `UPDATE applications SET status = $1, reviewer_id = $2, reviewer_note = $3, decided_at = $4, reviewed_at = COALESCE(reviewed_at, $4)
     WHERE id = $5 AND status IN ('SUBMITTED','UNDER_REVIEW') RETURNING id`,
    [status, reviewerId, note || null, now, id],
  );
  return rows.length === 1;
}

/** The student's own "who looked at my data" log. */
export async function listAuditForPerson(personId: string, limit = 20) {
  return q<{ actor_id: string; role: string; path: string; purpose: string; consent_id: string | null; status_code: number; at: string }>(
    "SELECT actor_id, role, path, purpose, consent_id, status_code, at FROM audit_log WHERE subject_id = $1 ORDER BY id DESC LIMIT $2",
    [personId, limit],
  );
}

export type Upload = { person_id: string; slot: string; mime: string; size: number; name: string; at: string };
const UPLOAD_COLS = "person_id, slot, mime, size, name, at";

export async function putUpload(u: Omit<Upload, "at">, content: Uint8Array) {
  await q(
    `INSERT INTO uploads (person_id, slot, mime, size, name, at, content) VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (person_id, slot) DO UPDATE SET mime = excluded.mime, size = excluded.size, name = excluded.name, at = excluded.at, content = excluded.content`,
    [u.person_id, u.slot, u.mime, u.size, u.name, new Date().toISOString(), Buffer.from(content)],
  );
}

export async function getUpload(personId: string, slot: string) {
  const [u] = await q<Upload>(`SELECT ${UPLOAD_COLS} FROM uploads WHERE person_id = $1 AND slot = $2`, [personId, slot]);
  return u ?? null;
}

export async function getUploadContent(personId: string, slot: string) {
  const [u] = await q<{ content: Uint8Array }>("SELECT content FROM uploads WHERE person_id = $1 AND slot = $2", [personId, slot]);
  return u?.content ?? null;
}

export async function listUploads(personId: string) {
  return q<Upload>(`SELECT ${UPLOAD_COLS} FROM uploads WHERE person_id = $1`, [personId]);
}

/** URL of a student's photo, versioned so a new upload shows at once. Reviewers address the applicant by id. */
export async function photoUrl(personId: string, asReviewer = false) {
  const u = await getUpload(personId, "photo");
  if (!u) return null;
  const params = new URLSearchParams({ ...(asReviewer ? { person: personId } : {}), v: u.at });
  return `/files/photo?${params}`;
}
