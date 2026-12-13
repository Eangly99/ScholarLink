import { changeStamp } from "@/lib/db";
import { getSession } from "@/lib/session";

/** Polled by <LiveRefresh>: a short string that changes when any application the caller can see changes. */
export async function GET() {
  const s = await getSession();
  if (!s) return new Response(null, { status: 401 });
  const stamp = await changeStamp(s.role === "OFFICER" ? "provider_id" : "person_id", s.sub);
  return new Response(stamp, { headers: { "Cache-Control": "no-store" } });
}
