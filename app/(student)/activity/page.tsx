import type { Metadata } from "next";
import { StudentShell } from "@/components/shell";
import { listAuditForPerson } from "@/lib/db";
import { getT, type MsgKey } from "@/lib/i18n";
import { PROVIDERS } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Data log" };

// The record owner a request went to, read from the sandbox route: /moi/... → MOI.
function owner(path: string) {
  if (path.startsWith("/snapshot/")) return "CamDX · v1.0";
  if (path.startsWith("/ScholarLink/") || path.startsWith("proof:")) return "ScholarLink";
  return RECORD[path.split("?")[0].split("/").pop() ?? ""] ?? (path.split("/")[1] ?? "").toUpperCase();
}
const RECORD: Record<string, string> = {
  "education-records": "MOEYS", "service-applications": "MOEYS", households: "MOI", coverages: "MOP, MOSVY", "identity-verifications": "MOI",
};

export default async function ActivityPage() {
  const s = await requireStudent();
  const { lang, t } = await getT();
  // One page view fans out into several CamDX calls; show them as one entry per actor, purpose and minute.
  const rows = Object.values(
    Object.groupBy(listAuditForPerson(s.sub, 200), (r) => [r.actor_id, r.purpose, r.consent_id, r.at.slice(0, 16)].join("|")),
  )
    .map((g) => ({ ...g![0], requests: g!, sources: [...new Set(g!.map(r => owner(r.path)))], failed: g!.some(r => r.status_code < 200 || r.status_code >= 300) }))
    .slice(0, 30);
  const time = new Intl.DateTimeFormat(lang === "km" ? "km-KH" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Phnom_Penh" });

  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/activity"
      band={
        <>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{t("activityTitle")}</h1>
          <p className="mt-2 max-w-[60ch] text-muted">{t("activityBody")}</p>
        </>
      }
    >
      {rows.length ? (
        <ol className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]">
          {rows.map((r, i) => {
            const who = r.role === "OFFICER" ? `${t("actByReviewer")} · ${PROVIDERS[r.actor_id]?.[lang] ?? r.actor_id}` : r.role === "SYSTEM" ? "CamDigiKey" : t("actByYou");
            return (
              <li key={i} className="grid gap-1 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4 sm:px-5">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {t(`act_${r.purpose}` as MsgKey)} <span className="font-medium text-muted">· {who}</span>
                  </p>
                  <details className="mt-1 text-[13px]">
                    <summary className="w-fit py-3 font-medium text-lagoon">{t("viewRequests")} ({r.requests.length})</summary>
                    <ul className="divide-y divide-line rounded-xl bg-mist px-3">
                      {r.requests.map((request, index) => (
                        <li key={index} className="flex items-start justify-between gap-2 py-2">
                          <span className="min-w-0 break-all">{request.path.startsWith("/snapshot/") ? t("sandboxSnapshot") : request.path}</span>
                          <span className={`tabular ${request.status_code < 200 || request.status_code >= 300 ? "text-coral-ink" : "text-mint-ink"}`}>{request.status_code}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                  <p className="mt-0.5 text-sm text-muted">
                    <span className="font-semibold text-lagoon">{r.sources.join(", ")}</span>
                    {r.consent_id && <span className="break-all"> · {t("actConsent", { id: r.consent_id.slice(0, 16) + "…" })}</span>}
                    {r.failed && <span className="text-coral-ink"> · {t("actFailed")}</span>}
                  </p>
                </div>
                <time dateTime={r.at} className="tabular text-sm text-muted sm:text-right">{time.format(new Date(r.at))}</time>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong px-5 py-6 text-[15px] text-muted">{t("activityEmpty")}</p>
      )}
    </StudentShell>
  );
}
