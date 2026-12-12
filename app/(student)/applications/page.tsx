import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationRow } from "@/components/programmes";
import { StudentShell } from "@/components/shell";
import { btn, card, SourceLabel } from "@/components/ui";
import { loadHistory } from "@/lib/camdx";
import { listApplicationsForPerson } from "@/lib/db";
import { formatDate, getT, type T, type Lang } from "@/lib/i18n";
import { getProgramme } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const s = await requireStudent();
  const { lang, t } = await getT();
  const apps = listApplicationsForPerson(s.sub);
  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/applications"
      band={<h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{t("myApplications")}</h1>}
    >
      {apps.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]">
          {apps.map((a) => <ApplicationRow key={a.id} a={a} p={getProgramme(a.service_id)} t={t} lang={lang} />)}
        </ul>
      ) : (
        <div className="rounded-[var(--radius-card)] bg-lagoon-tint px-6 py-10">
          <p className="max-w-[46ch] text-lg">{t("noApplications")}</p>
          <Link href="/dashboard#programmes" className={`${btn.primary} mt-5`}>{t("browse")}</Link>
        </div>
      )}
      <section aria-labelledby="history" className="mt-10">
        <h2 id="history" className="text-xl font-semibold tracking-[-0.02em]">{t("historyTitle")}</h2>
        <p className="mt-1 mb-4 max-w-[64ch] text-[15px] text-muted">{t("historyBody")}</p>
        <History personId={s.sub} consentId={s.consentId} t={t} lang={lang} />
      </section>
    </StudentShell>
  );
}

async function History({ personId, consentId, t, lang }: { personId: string; consentId: string; t: T; lang: Lang }) {
  const history = await loadHistory(personId, consentId).catch(() => null);
  if (!history) return <p role="status" className="text-amber-ink">{t("historyUnavailable")}</p>;
  if (!history.entries.length) return <p className="text-muted">{t("historyEmpty")}</p>;
  return (
    <>
      <SourceLabel origin={history.origin} lang={lang} t={t} />
      <ul className={`mt-2 divide-y divide-line ${card}`}>
        {history.entries.map(entry => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="font-semibold" lang="en">{entry.name}</p>
              <p className="mt-1 text-sm text-muted">{formatDate(entry.submitted_at, lang)} · {entry.id}</p>
              <p className="mt-1 text-[13px] text-muted">{entry.service_id}{entry.related_record_id && ` · ${entry.related_record_id}`}</p>
            </div>
            <span className="rounded-full bg-mist px-3 py-1 text-sm font-medium">{t(`status_${entry.status}`)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
