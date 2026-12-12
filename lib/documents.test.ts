import { test } from "node:test";
import assert from "node:assert/strict";
import { canReadDocuments, MAX_DOCUMENT_SIZE, readDocuments } from "./documents.ts";

test("only the consenting applicant and the receiving institution can retrieve documents", () => {
  const applicant = { sub: "student", consentId: "yes", role: "STUDENT" as const };
  const reviewer = { sub: "ITC", consentId: null, role: "OFFICER" as const };
  const app = { person_id: "student", provider_id: "ITC" };
  assert.ok(canReadDocuments(applicant, app));
  assert.ok(canReadDocuments(reviewer, app));
  assert.ok(!canReadDocuments({ ...applicant, consentId: null }, app));
  assert.ok(!canReadDocuments(applicant, { ...app, person_id: "other" }));
  assert.ok(!canReadDocuments(reviewer, { ...app, provider_id: "RUPP" }));
});

test("a two-document award rejects partial, duplicate, oversized and disguised files", async () => {
  const form = new FormData();
  const read = () => readDocuments(form, ["recommendation", "essay"]);
  form.set("doc:recommendation", new File(["%PDF-1.7"], "letter.pdf"));
  assert.equal(await read(), null);
  form.set("doc:essay", new File(["not a PDF"], "fake.pdf", { type: "application/pdf" }));
  assert.equal(await read(), null);
  form.set("doc:essay", new File(["%PDF-", new Uint8Array(MAX_DOCUMENT_SIZE)], "large.pdf"));
  assert.equal(await read(), null);
  form.set("doc:essay", new File(["%PDF-1.7"], "essay.pdf"));
  assert.deepEqual((await read())?.map(d => d.name), ["letter.pdf", "essay.pdf"]);
  form.append("doc:essay", new File(["%PDF-1.7"], "another.pdf"));
  assert.equal(await read(), null);
  assert.deepEqual(await readDocuments(form, []), []);
});
