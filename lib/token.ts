import { createHmac, timingSafeEqual } from "node:crypto";

export type Role = "STUDENT" | "OFFICER";
/** Mirrors CamDigiKey's AuthAssertion (subject_id, role) plus the granted consent id. */
export type Session = { sub: string; name: string; nameKm: string; role: Role; consentId: string | null; exp: number };

export const SESSION_COOKIE = "sl_session";

export function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return s;
}

export function sign(s: Session, key = secret()) {
  const body = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${body}.${createHmac("sha256", key).update(body).digest("base64url")}`;
}

export function verify(token: string | undefined, key = secret(), now = Date.now()): Session | null {
  if (!token) return null;
  const [body, mac, extra] = token.split(".");
  if (!body || !mac || extra !== undefined) return null;
  const want = createHmac("sha256", key).update(body).digest();
  const got = Buffer.from(mac, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    return typeof s.exp === "number" && s.exp * 1000 > now ? s : null;
  } catch {
    return null;
  }
}
