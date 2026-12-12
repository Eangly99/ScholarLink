import type { Coverage, EducationRecord, IdentityVerification, Person } from "./camdx";

export type CheckKey = "identity" | "bacii" | "enrollment" | "need";
export type CheckState = "pass" | "fail" | "missing" | "demo";
export type Check = {
  key: CheckKey;
  state: CheckState;
  source: "MOI" | "CamDigiKey" | "MOEYS" | "MOP" | "MOSVY" | "MOP · MOSVY";
  points: number;
  recordId?: string;
  origin?: "api" | "snapshot";
  detail: Record<string, string | number>;
};
export type Evaluation = { checks: Check[]; score: number };

export const KYC_MIN_SCORE = 0.85;
const GRADE_BONUS: Record<string, number> = { A: 20, B: 15, C: 10, D: 5, E: 0 };
const NEED_PROGRAMMES = new Set(["IDPOOR", "FAMILY_PACKAGE"]);
const OWNER: Record<string, Check["source"]> = { "ORGANIZATION-0005": "MOP", "ORGANIZATION-0008": "MOSVY" };

/** Advisory score out of 100; which checks a programme requires is decided by `eligibleFor`. */
export function evaluate(
  person: Person,
  edu: EducationRecord[],
  coverages: Coverage[],
  verifications: IdentityVerification[],
  { today = new Date().toISOString().slice(0, 10), camDigiKey = false } = {},
): Evaluation {
  const checks: Check[] = [];

  // Identity: MOI record already verified, or an eKYC match at or above the threshold.
  const best = verifications.filter(v => v.person_id === person.id && !v.incorrect_fields?.length && v.score <= 1)
    .reduce<IdentityVerification | null>((a, v) => (!a || v.score > a.score ? v : a), null);
  if (person.identity_status === "VERIFIED") {
    checks.push({ key: "identity", state: "pass", source: "MOI", points: 20, recordId: person.id, detail: { method: "MOI" } });
  } else if (person.identity_status !== "REVOKED" && best && best.score >= KYC_MIN_SCORE) {
    checks.push({ key: "identity", state: "pass", source: "MOI", points: 20, recordId: best.id, detail: { method: "EKYC", score: best.score } });
  } else if (person.identity_status === "REVOKED") {
    checks.push({ key: "identity", state: "fail", source: "MOI", points: 0, recordId: person.id, detail: { method: "REVOKED" } });
  } else if (camDigiKey) {
    // Simulated sign-in allows the demo but isn't MOI evidence and earns no points.
    checks.push({ key: "identity", state: "demo", source: "CamDigiKey", points: 0, detail: { method: "CAMDIGIKEY" } });
  } else {
    checks.push({ key: "identity", state: "missing", source: "MOI", points: 0, detail: best ? { method: "EKYC_LOW", score: best.score } : {} });
  }

  // BacII: prefer the latest PASS; a FAIL only counts when there is no PASS.
  const bacii = edu.filter((e) => e.record_type === "BACII").sort((a, b) => b.academic_year.localeCompare(a.academic_year));
  const pass = bacii.find((e) => e.result === "PASS");
  const failed = bacii.find((e) => e.result === "FAIL");
  if (pass) {
    const grade = (pass.grade ?? "").toUpperCase();
    checks.push({ key: "bacii", state: "pass", source: "MOEYS", points: 20 + (GRADE_BONUS[grade] ?? 0), recordId: pass.id, detail: { grade: grade || "-", year: pass.academic_year } });
  } else if (failed) {
    checks.push({ key: "bacii", state: "fail", source: "MOEYS", points: 0, recordId: failed.id, detail: { year: failed.academic_year } });
  } else {
    checks.push({ key: "bacii", state: "missing", source: "MOEYS", points: 0, detail: {} });
  }

  // A newer NOT_ENROLLED record supersedes a previous enrollment.
  const enrolled = edu
    .filter((e) => e.record_type === "ENROLLMENT")
    .sort((a, b) => b.academic_year.localeCompare(a.academic_year))[0];
  checks.push(
    enrolled?.result === "ENROLLED"
      ? { key: "enrollment", state: "pass", source: "MOEYS", points: 20, recordId: enrolled.id, detail: { year: enrolled.academic_year } }
      : { key: "enrollment", state: "missing", source: "MOEYS", points: 0, detail: {} },
  );

  // Financial need: an active IDPoor or Family Package entitlement for the student or their household.
  const need = coverages.find(
    (c) => NEED_PROGRAMMES.has(c.programme_code) && c.status === "ELIGIBLE" && (!c.valid_until || c.valid_until >= today),
  );
  checks.push(
    need
      ? { key: "need", state: "pass", source: OWNER[need.source_owner_id ?? ""] ?? "MOSVY", points: 20, recordId: need.id, detail: { programme: need.programme_code, validUntil: need.valid_until ?? "-" } }
      : { key: "need", state: "missing", source: "MOP · MOSVY", points: 0, detail: {} },
  );

  return { checks, score: checks.reduce((s, c) => s + c.points, 0) };
}

const GRADES = "ABCDE"; // BacII grades, best first

/** A check meets a requirement when it passed and, for BacII with a minimum grade, the grade is that good or better. */
export function meets(c: Check | undefined, minGrade?: string): boolean {
  if (c?.key === "identity" && c.state === "demo") return true;
  if (c?.state !== "pass") return false;
  if (c.key !== "bacii" || !minGrade) return true;
  const grade = String(c.detail.grade);
  if (grade.length !== 1) return false;
  const g = GRADES.indexOf(grade);
  return g >= 0 && g <= GRADES.indexOf(minGrade);
}

export const eligibleFor = (checks: Check[], requires: CheckKey[], minGrade?: string) =>
  requires.every((k) => meets(checks.find((c) => c.key === k), minGrade));
