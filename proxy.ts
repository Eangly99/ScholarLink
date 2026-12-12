import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verify } from "./lib/token";

// Fast redirects only. Every page and action checks the session again (lib/session.ts).
export function proxy(req: NextRequest) {
  const s = verify(req.cookies.get(SESSION_COOKIE)?.value);
  const path = req.nextUrl.pathname;
  const to = (p: string) => NextResponse.redirect(new URL(p, req.url));

  if (!s) return to("/auth/camdigikey");
  if (path.startsWith("/review")) return s.role === "OFFICER" ? NextResponse.next() : to("/dashboard");
  if (s.role === "OFFICER") return to("/review");
  if (!s.consentId) return to("/auth/consent");
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/apply/:path*", "/applications/:path*", "/activity", "/profile", "/institutions/:path*", "/review/:path*"],
};
