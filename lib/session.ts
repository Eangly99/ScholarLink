import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sign, verify, type Session } from "./token";
import { hasConsent } from "./db";

export type { Role, Session } from "./token";

const TTL_SECONDS = 8 * 60 * 60;

export async function getSession() {
  const s = verify((await cookies()).get(SESSION_COOKIE)?.value);
  if (s?.role === "STUDENT" && s.consentId && !(await hasConsent(s.consentId, s.sub))) return { ...s, consentId: null };
  return s;
}

export async function setSession(s: Omit<Session, "exp">, exp = Math.floor(Date.now() / 1000) + TTL_SECONDS) {
  (await cookies()).set(SESSION_COOKIE, sign({ ...s, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(exp * 1000),
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Use in every page and action: the proxy check is only a fast path, this is the real gate. */
export async function requireStudent() {
  const s = await getSession();
  if (!s) redirect("/auth/camdigikey");
  if (s.role !== "STUDENT") redirect("/review");
  if (!s.consentId) redirect("/auth/consent");
  return s as Session & { consentId: string };
}

export async function requireOfficer() {
  const s = await getSession();
  if (!s) redirect("/auth/camdigikey");
  if (s.role !== "OFFICER") redirect("/dashboard");
  return s;
}
