import assert from "node:assert/strict";
import { test } from "node:test";
import { accounts, services, snapshotEvidence, snapshotHistory, SNAPSHOT_DATE } from "./sandbox.ts";
import { eligibleFor, evaluate } from "./eligibility.ts";

test("frozen CamDX examples join each person's own service and education records", () => {
  for (const { id } of accounts) {
    const data = snapshotEvidence(id);
    for (const app of snapshotHistory(id)) {
      assert.equal(app.applicant_id, id);
      assert.ok(services.some(d => d.id === app.service_id));
      if (app.related_record_id) assert.ok(data.education.some(r => r.id === app.related_record_id && r.person_id === id));
    }
  }
  assert.throws(() => snapshotEvidence("PERSON-9999"));
});

test("MOI, enrollment and household support qualify the verified example without a BacII result", () => {
  const ev = snapshotEvidence("PERSON-0137");
  const { checks, score } = evaluate(ev.person, ev.education, ev.coverages, ev.verifications, { today: SNAPSHOT_DATE, camDigiKey: true });
  assert.equal(score, 60);
  assert.equal(eligibleFor(checks, ["identity", "enrollment", "need"]), true);
  assert.equal(eligibleFor(checks, ["identity", "enrollment", "bacii"]), false);
  assert.equal(checks.find(c => c.key === "need")?.recordId, "COVERAGE-0141");
});
