import "server-only";
import { cache } from "react";
import { hasConsent, logAudit } from "./db";
import { evaluate } from "./eligibility";
import { PROGRAMMES } from "./programmes";
import type { Role } from "./session";
import { services, SNAPSHOT_DATE, snapshotEvidence, snapshotHistory } from "./sandbox";

// Field names follow the sandbox OpenAPI schemas (https://sbh-api.tsc.gov.kh/openapi.json).
export type Person = {
  id: string; full_name: string; full_name_kh?: string; first_name_en?: string; last_name_en?: string;
  dob?: string; gender?: "F" | "M" | "UNSPECIFIED"; identity_status: "VERIFIED" | "UNVERIFIED" | "REVOKED";
};
export type EducationRecord = {
  id: string; person_id: string; record_type: "BACII" | "ENROLLMENT"; institution_id: string;
  academic_year: string; result: "PASS" | "FAIL" | "ENROLLED" | "NOT_ENROLLED" | "UNKNOWN"; grade?: string;
};
export type Coverage = {
  id: string; programme_code: "IDPOOR" | "NSSF" | "HEF" | "FAMILY_PACKAGE"; person_id?: string; household_id?: string;
  status: "ELIGIBLE" | "NOT_ELIGIBLE" | "UNKNOWN" | "PENDING" | "EXPIRED"; valid_until?: string; source_owner_id?: string;
};
export type IdentityVerification = { id: string; person_id: string; check_type: string; checked_at: string; score: number; incorrect_fields?: string[] };
export type Household = { household_id: string; member_ids: string[]; status: "ACTIVE" | "CLOSED" };
export type ServiceDefinition = { id: string; service_name: string; service_type: string; provider_id: string; required_evidence: string[] };
export type ServiceApplication = {
  id: string; applicant_id: string; service_id: string; submitted_at: string; related_record_id?: string;
  status: "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "COMPLETED";
};
type List<T> = { items: T[]; total: number };

/** Who is asking and why: every call is written to the audit log, like a CamDX AuditEntry. */
type Ctx = { actorId: string; role: Role; purpose: string; consentId?: string; subjectId?: string };

export class CamdxError extends Error {
  constructor(public status: number) {
    super(`CamDX request failed (${status})`);
  }
}

const BASE = process.env.CAMDX_BASE_URL ?? "https://sbh-api.tsc.gov.kh";
const id = (s: string) => encodeURIComponent(s);
const useApi = process.env.CAMDX_MODE !== "snapshot" && !!process.env.CAMDX_TOKEN && process.env.CAMDX_TOKEN !== "camdx_your_32_char_token_here";

// The published snapshot and staging API represent the same release. Never mix them within an evidence check.
async function exchange<T>(ctx: Ctx, read: () => Promise<T>, snapshot: () => T) {
  if (ctx.subjectId && (!ctx.consentId || !hasConsent(ctx.consentId, ctx.subjectId))) throw new Error("Consent expired");
  if (useApi) {
    try {
      return { data: await read(), origin: "api" as const };
    } catch (error) {
      if (!(error instanceof CamdxError) || error.status === 404) throw error;
    }
  }
  const data = snapshot();
  logAudit({ actorId: ctx.actorId, role: ctx.role, subjectId: ctx.subjectId ?? null,
    path: `/snapshot/${ctx.purpose}`, purpose: ctx.purpose, consentId: ctx.consentId ?? null, status: 200 });
  return { data, origin: "snapshot" as const };
}

async function get<T>(path: string, ctx: Ctx): Promise<T> {
  const token = process.env.CAMDX_TOKEN;
  if (!token) throw new Error("CAMDX_TOKEN is not set");
  let status = 0;
  try {
    const res = await fetch(BASE + path, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      // the sandbox snapshot is frozen; the tag lets a student's "Check again" refetch just their records
      next: { revalidate: 3600, tags: ctx.subjectId ? [`person:${ctx.subjectId}`] : [] },
      signal: AbortSignal.timeout(4500),
    });
    status = res.status;
    if (!res.ok) throw new CamdxError(res.status);
    return (await res.json()) as T;
  } catch (error) {
    if (!status || error instanceof SyntaxError) status = 502;
    throw new CamdxError(status);
  } finally {
    logAudit({ actorId: ctx.actorId, role: ctx.role, subjectId: ctx.subjectId ?? null, path, purpose: ctx.purpose, consentId: ctx.consentId ?? null, status });
  }
}

const list = async <T>(path: string, ctx: Ctx) => (await get<List<T>>(path, ctx)).items;

/** Everything a scholarship decision needs, fetched in parallel from MOI, MOEYS and MOSVY. */
async function getStudentEvidence(personId: string, ctx: Ctx) {
  const p = `/moi/open-api/v1/people/${id(personId)}`;
  const [person, education, households, personCoverages, verifications] = await Promise.all([
    get<Person>(p, ctx),
    list<EducationRecord>(`${p}/education-records?limit=100`, ctx),
    list<Household>(`${p}/households?limit=100`, ctx),
    list<Coverage>(`${p}/coverages?limit=100`, ctx),
    list<IdentityVerification>(`${p}/identity-verifications?limit=100`, ctx),
  ]);
  if (person.id !== personId) throw new Error("Unexpected sandbox subject");
  const active = households.filter(h => h.status === "ACTIVE" && h.member_ids.includes(personId));
  const householdCoverages = await Promise.all(
    active.map((h) => list<Coverage>(`/moi/open-api/v1/households/${id(h.household_id)}/coverages?limit=100`, ctx)),
  );
  return {
    person,
    education: education.filter(e => e.person_id === personId),
    verifications: verifications.filter(v => v.person_id === personId),
    coverages: [...personCoverages, ...householdCoverages.flat()].filter(c =>
      c.person_id ? c.person_id === personId : active.some(h => h.household_id === c.household_id)),
  };
}

const getScholarships = cache(async (actorId: string, role: Role) => {
  const ctx = { actorId, role, purpose: "PROGRAMME_LIST" };
  const { data, origin } = await exchange(ctx,
    () => list<ServiceDefinition>("/moeys/open-api/v1/service-definitions?service_type=SCHOLARSHIP&limit=100", ctx),
    () => services);
  return { definitions: data.filter(d => d.service_type === "SCHOLARSHIP" && d.provider_id === "ORGANIZATION-0002"), origin };
});

/** Evidence plus its evaluation, memoised per request so a page and its children share one set of lookups. */
export const loadEvidence = cache(async (personId: string, consentId: string, actorId: string, role: Role) => {
  const purpose = role === "OFFICER" ? "SCHOLARSHIP_REVIEW" : "SCHOLARSHIP_APPLICATION";
  const ctx = { actorId, role, purpose, consentId, subjectId: personId };
  const { data, origin } = await exchange(ctx, () => getStudentEvidence(personId, ctx), () => snapshotEvidence(personId));
  const result = evaluate(data.person, data.education, data.coverages, data.verifications, { camDigiKey: true, today: SNAPSHOT_DATE });
  return { score: result.score, origin, checks: result.checks.map(c => ({ ...c, origin })) };
});

/** Programmes open on ScholarLink: CamDX ones only if their service definition really exists in the sandbox. */
export const loadProgrammes = cache(async (actorId: string, role: Role) => {
  const { definitions } = await getScholarships(actorId, role);
  return PROGRAMMES.filter(p => p.source === "LISTED" || definitions.some(d =>
    d.id === p.id && d.provider_id === p.providerId && d.required_evidence.includes("EducationRecord") &&
    p.requires.some(key => key === "bacii" || key === "enrollment")));
});

/** Read-only MOEYS history is separate from the application's local review queue. */
export async function loadHistory(personId: string, consentId: string) {
  const ctx = { actorId: personId, role: "STUDENT" as const, purpose: "SCHOLARSHIP_HISTORY", consentId, subjectId: personId };
  const [{ data, origin }, { definitions }] = await Promise.all([
    exchange(ctx, () => list<ServiceApplication>(`/moi/open-api/v1/people/${id(personId)}/service-applications?limit=100`, ctx), () => snapshotHistory(personId)),
    getScholarships(personId, "STUDENT"),
  ]);
  const entries = data.flatMap(a => {
    const service = definitions.find(d => d.id === a.service_id);
    return a.applicant_id === personId && service ? [{ ...a, name: service.service_name }] : [];
  }).sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
  return { entries, origin };
}
