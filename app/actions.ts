"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { loadEvidence, loadProgrammes } from "@/lib/camdx";
import { createApplication, DATA_DIR, decideApplication, getApplication, logAudit, putUpload, saveConsent } from "@/lib/db";
import { eligibleFor, type CheckKey } from "@/lib/eligibility";
import { EXT, sniff, type Mime } from "@/lib/sniff";
import { DEMO_STUDENTS, PROGRAMMES, PROVIDERS } from "@/lib/programmes";
import { readDocuments } from "@/lib/documents";
import { clearSession, getSession, requireOfficer, requireStudent, setSession } from "@/lib/session";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function setLang(form: FormData) {
  const lang = str(form, "lang") === "km" ? "km" : "en";
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}

/** Mock CamDigiKey: the AuthAssertion is created here. A real OIDC callback would replace only this. */
export async function signInStudent(form: FormData) {
  const personId = str(form, "personId");
  const p = DEMO_STUDENTS.find(student => student.id === personId);
  if (!p) redirect("/auth/camdigikey");
  await setSession({ sub: p.id, name: p.name, nameKm: p.nameKm, role: "STUDENT", consentId: null });
  const choice = PROGRAMMES.find(p => p.id === str(form, "programme"));
  redirect(choice ? `/auth/consent?programme=${choice.id}` : "/auth/consent");
}

export async function signInOfficer(form: FormData) {
  const orgId = str(form, "orgId");
  if (!Object.hasOwn(PROVIDERS, orgId)) redirect("/auth/camdigikey");
  const org = PROVIDERS[orgId];
  await setSession({ sub: orgId, name: org.en, nameKm: org.km, role: "OFFICER", consentId: null });
  redirect("/review");
}

export async function grantConsent(form: FormData) {
  const s = await getSession();
  if (!s || s.role !== "STUDENT") redirect("/auth/camdigikey");
  if (s.consentId) redirect("/dashboard");
  const consentId = `CONSENT-${randomUUID()}`;
  saveConsent(consentId, s.sub, s.exp);
  await setSession({ ...s, consentId }, s.exp);
  const choice = PROGRAMMES.find(p => p.id === str(form, "programme"));
  redirect(choice ? `/apply/${choice.id}` : "/dashboard");
}

export async function declineConsent() {
  await clearSession();
  redirect("/?declined=1");
}

export async function signOut() {
  await clearSession();
  redirect("/");
}

export async function submitApplication(form: FormData) {
  const s = await requireStudent();
  const serviceId = str(form, "serviceId");
  const motivation = str(form, "motivation").slice(0, 1000);
  const programme = (await loadProgrammes(s.sub, "STUDENT")).find((p) => p.id === serviceId);
  if (!programme || form.get("agree") !== "on") redirect(`/apply/${encodeURIComponent(serviceId)}`);

  // Re-evaluate on the server: the page the student saw is not trusted as proof.
  const ev = await loadEvidence(s.sub, s.consentId, s.sub, "STUDENT");
  if (!eligibleFor(ev.checks, programme.requires, programme.minGrade)) redirect(`/apply/${encodeURIComponent(serviceId)}`);

  const documents = await readDocuments(form, programme.documents);
  if (!documents) redirect(`/apply/${programme.id}?err=documents#documents`);
  const { id, existed } = createApplication({
    personId: s.sub, personName: s.name, personNameKm: s.nameKm,
    serviceId, providerId: programme.providerId,
    score: ev.score, checks: ev.checks, documents, motivation, consentId: s.consentId,
  });
  redirect(`/applications/${id}${existed ? "" : "?sent=1"}`);
}

export async function decide(form: FormData) {
  const s = await requireOfficer();
  const id = str(form, "id");
  const decision = str(form, "decision");
  const note = str(form, "note").slice(0, 500);
  const app = getApplication(id);
  // Reviewers only decide their own institution's applications.
  if (!app || app.provider_id !== s.sub || (decision !== "APPROVED" && decision !== "REJECTED")) redirect("/review");
  decideApplication(id, s.sub, decision, note);
  redirect(`/review/${id}`);
}

// ---- Profile: photo, proof for a missing record, and a fresh lookup ----

const PHOTO_MAX = 2 * 1024 * 1024;
const PROOF_MAX = 5 * 1024 * 1024;
const IMAGES: Mime[] = ["image/png", "image/jpeg", "image/webp"];
const SLOTS: CheckKey[] = ["identity", "bacii", "enrollment", "need"];

/** Validates by size and by the file's own bytes, then stores it under data/uploads with a random name. */
async function store(personId: string, slot: string, file: FormDataEntryValue | null, max: number, allowed: Mime[]) {
  if (!(file instanceof File) || file.size === 0 || file.size > max) return false;
  const buf = new Uint8Array(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime || !allowed.includes(mime)) return false;
  const name = `${randomUUID()}.${EXT[mime]}`;
  await mkdir(`${DATA_DIR}/uploads`, { recursive: true });
  await writeFile(`${DATA_DIR}/uploads/${name}`, buf);
  const old = putUpload({ person_id: personId, slot, file: name, mime, size: buf.length, name: file.name.slice(0, 120) });
  if (old) await unlink(`${DATA_DIR}/uploads/${old}`).catch(() => {});
  return true;
}

export async function uploadPhoto(form: FormData) {
  const s = await requireStudent();
  const ok = await store(s.sub, "photo", form.get("file"), PHOTO_MAX, IMAGES);
  redirect(ok ? "/profile?done=photo" : "/profile?err=photo");
}

export async function uploadProof(form: FormData) {
  const s = await requireStudent();
  const slot = str(form, "slot") as CheckKey;
  if (!SLOTS.includes(slot)) redirect("/profile");
  const ok = await store(s.sub, slot, form.get("file"), PROOF_MAX, [...IMAGES, "application/pdf"]);
  if (ok) logAudit({ actorId: s.sub, role: "STUDENT", subjectId: s.sub, path: `proof:${slot}`, purpose: "PROOF_UPLOAD", consentId: s.consentId, status: 201 });
  redirect(ok ? `/profile?done=proof#${slot}` : `/profile?err=proof#${slot}`);
}

export async function checkAgain() {
  const s = await requireStudent();
  updateTag(`person:${s.sub}`);
  redirect("/profile?done=checked");
}
