import { readFile } from "node:fs/promises";
import { DATA_DIR, getUpload, listApplicationsForProvider } from "@/lib/db";
import { getSession } from "@/lib/session";

const SLOTS = new Set(["photo", "identity", "bacii", "enrollment", "need"]);

/** Serves a student's own uploads to them, and an applicant's to reviewers of an institution they applied to. Nobody else. */
export async function GET(req: Request, { params }: RouteContext<"/files/[slot]">) {
  const { slot } = await params;
  const s = await getSession();
  if (!s || !SLOTS.has(slot)) return new Response("Not found", { status: 404 });

  let personId = s.sub;
  if (s.role === "OFFICER") {
    personId = new URL(req.url).searchParams.get("person") ?? "";
    if (!listApplicationsForProvider(s.sub).some((a) => a.person_id === personId)) return new Response("Not found", { status: 404 });
  } else if (!s.consentId) return new Response("Not found", { status: 404 });

  const u = getUpload(personId, slot);
  if (!u) return new Response("Not found", { status: 404 });
  const body = await readFile(`${DATA_DIR}/uploads/${u.file}`).catch(() => null);
  if (!body) return new Response("Not found", { status: 404 });

  // Only byte-checked PNG/JPEG/WebP/PDF are ever stored; PDFs download instead of opening in our origin.
  const pdf = u.mime === "application/pdf";
  return new Response(body, {
    headers: {
      "Content-Type": u.mime,
      "Content-Disposition": `${pdf ? "attachment" : "inline"}; filename="${slot}.${u.file.split(".").pop()}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
