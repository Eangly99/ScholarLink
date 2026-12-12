import { test } from "node:test";
import assert from "node:assert/strict";
import { eligibleFor, evaluate } from "./eligibility.ts";
import type { Coverage, EducationRecord, IdentityVerification, Person } from "./camdx.ts";

const person = (identity_status: Person["identity_status"] = "VERIFIED"): Person => ({
  id: "PERSON-1", full_name: "SOK Dara", dob: "2008-01-01", gender: "M", identity_status,
});
const edu = (record_type: EducationRecord["record_type"], result: EducationRecord["result"], academic_year = "2025-2026", grade?: string): EducationRecord => ({
  id: `E-${record_type}-${result}-${academic_year}`, person_id: "PERSON-1", record_type, institution_id: "ORG-2", academic_year, result, grade,
});
const cov = (programme_code: Coverage["programme_code"], status: Coverage["status"], valid_until?: string): Coverage => ({
  id: `C-${programme_code}`, programme_code, household_id: "H-1", status, valid_until,
});
const kyc = (score: number): IdentityVerification => ({ id: `V-${score}`, person_id: "PERSON-1", check_type: "INFO_FACE", checked_at: "2026-01-01", score });
const T = { today: "2026-12-02" };
const state = (e: ReturnType<typeof evaluate>, key: string) => e.checks.find((c) => c.key === key)!.state;

test("strong applicant scores 100 and is eligible", () => {
  const e = evaluate(person(), [edu("BACII", "PASS", "2025-2026", "A"), edu("ENROLLMENT", "ENROLLED")], [cov("IDPOOR", "ELIGIBLE", "2027-01-01")], [], T);
  assert.equal(e.score, 100);
  assert.equal(eligibleFor(e.checks, ["identity", "bacii", "enrollment", "need"]), true);
});

test("no records at all: everything missing except a verified identity", () => {
  const e = evaluate(person(), [], [], [], T);
  assert.deepEqual(e.checks.map((c) => c.state), ["pass", "missing", "missing", "missing"]);
  assert.equal(eligibleFor(e.checks, ["identity", "enrollment"]), false);
  assert.equal(eligibleFor(e.checks, ["identity"]), true);
  assert.equal(e.score, 20);
});

test("eKYC score exactly at the threshold passes, just below does not", () => {
  assert.equal(state(evaluate(person("UNVERIFIED"), [], [], [kyc(0.85)], T), "identity"), "pass");
  assert.equal(state(evaluate(person("UNVERIFIED"), [], [], [kyc(0.84)], T), "identity"), "missing");
});

test("revoked identity fails", () => {
  assert.equal(state(evaluate(person("REVOKED"), [], [], [], T), "identity"), "fail");
});

test("a later PASS wins over an earlier FAIL; FAIL alone fails", () => {
  const both = evaluate(person(), [edu("BACII", "FAIL", "2024-2025"), edu("BACII", "PASS", "2025-2026", "C")], [], [], T);
  assert.equal(state(both, "bacii"), "pass");
  assert.equal(state(evaluate(person(), [edu("BACII", "FAIL")], [], [], T), "bacii"), "fail");
});

test("expired, ineligible or unrelated coverage does not count as need", () => {
  assert.equal(state(evaluate(person(), [], [cov("IDPOOR", "ELIGIBLE", "2026-12-01")], [], T), "need"), "missing");
  assert.equal(state(evaluate(person(), [], [cov("IDPOOR", "PENDING", "2027-12-01")], [], T), "need"), "missing");
  assert.equal(state(evaluate(person(), [], [cov("NSSF", "ELIGIBLE", "2027-12-01")], [], T), "need"), "missing");
  assert.equal(state(evaluate(person(), [], [cov("FAMILY_PACKAGE", "ELIGIBLE", T.today)], [], T), "need"), "pass");
});

test("NOT_ENROLLED does not satisfy enrollment", () => {
  assert.equal(state(evaluate(person(), [edu("ENROLLMENT", "NOT_ENROLLED")], [], [], T), "enrollment"), "missing");
});

test("simulated login earns no points and neither it nor an old verification overrides revocation", () => {
  const demo = evaluate(person("UNVERIFIED"), [], [], [], { ...T, camDigiKey: true });
  assert.equal(state(demo, "identity"), "demo");
  assert.equal(demo.score, 0);
  assert.ok(eligibleFor(demo.checks, ["identity"]));
  assert.equal(state(evaluate(person("REVOKED"), [], [], [kyc(1)], { ...T, camDigiKey: true }), "identity"), "fail");
  assert.equal(state(evaluate(person("UNVERIFIED"), [], [], [{ ...kyc(1), incorrect_fields: ["dob"] }], T), "identity"), "missing");
});

test("a newer not-enrolled record supersedes a prior enrollment", () => {
  const previous = { ...edu("ENROLLMENT", "ENROLLED"), academic_year: "2024-2025" };
  assert.equal(state(evaluate(person(), [previous, edu("ENROLLMENT", "NOT_ENROLLED")], [], [], T), "enrollment"), "missing");
});

test("need names its record owner: IDPoor is MOP, Family Package is MOSVY", () => {
  const src = (c: Coverage) => evaluate(person(), [], [c], [], T).checks.find((x) => x.key === "need")!.source;
  assert.equal(src({ ...cov("IDPOOR", "ELIGIBLE", "2027-01-01"), source_owner_id: "ORGANIZATION-0005" }), "MOP");
  assert.equal(src({ ...cov("FAMILY_PACKAGE", "ELIGIBLE", "2027-01-01"), source_owner_id: "ORGANIZATION-0008" }), "MOSVY");
});

test("minimum BacII grade: C or better passes B and C, not D or a missing grade", () => {
  const at = (g?: string) => evaluate(person(), [edu("BACII", "PASS", "2025-2026", g)], [], [], T).checks;
  assert.equal(eligibleFor(at("B"), ["bacii"], "C"), true);
  assert.equal(eligibleFor(at("C"), ["bacii"], "C"), true);
  assert.equal(eligibleFor(at("D"), ["bacii"], "C"), false);
  assert.equal(eligibleFor(at(undefined), ["bacii"], "C"), false);
  assert.equal(eligibleFor(at("D"), ["bacii"]), true);
});
