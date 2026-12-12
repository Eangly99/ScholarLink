import { sniff, type Mime } from "./sniff.ts";

export type DocumentKey = "recommendation" | "essay" | "portfolio";
export type Attachment = { key: DocumentKey; name: string; mime: Mime; bytes: Uint8Array };
export const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

export function canReadDocuments(
  viewer: { sub: string; role: "STUDENT" | "OFFICER"; consentId: string | null },
  application: { person_id: string; provider_id: string },
) {
  return viewer.role === "OFFICER"
    ? viewer.sub === application.provider_id
    : !!viewer.consentId && viewer.sub === application.person_id;
}

export async function readDocuments(form: FormData, required: DocumentKey[]): Promise<Attachment[] | null> {
  const documents: Attachment[] = [];
  for (const key of required) {
    const files = form.getAll(`doc:${key}`);
    const file = files[0];
    if (files.length !== 1 || !(file instanceof File) || !file.size || file.size > MAX_DOCUMENT_SIZE) return null;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = sniff(bytes);
    if (!mime) return null;
    documents.push({ key, mime, bytes, name: file.name.slice(0, 120) });
  }
  return documents;
}
