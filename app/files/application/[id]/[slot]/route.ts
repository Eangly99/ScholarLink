import { getApplication, getDocument, logAudit } from "@/lib/db";
import { canReadDocuments } from "@/lib/documents";
import { getSession } from "@/lib/session";
import { EXT } from "@/lib/sniff";

export async function GET(_req: Request, { params }: RouteContext<"/files/application/[id]/[slot]">) {
  const { id, slot } = await params;
  const s = await getSession();
  const a = s && (await getApplication(id));
  if (!s || !a || !canReadDocuments(s, a)) {
    return new Response("Not found", { status: 404 });
  }
  const doc = await getDocument(id, slot);
  if (!doc) return new Response("Not found", { status: 404 });
  await logAudit({ actorId: s.sub, role: s.role, subjectId: a.person_id, path: `/ScholarLink/${id}/${slot}`,
    purpose: "DOCUMENT_VIEW", consentId: a.consent_id, status: 200 });
  return new Response(new Uint8Array(doc.bytes), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Disposition": `attachment; filename="${slot}.${EXT[doc.mime]}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
