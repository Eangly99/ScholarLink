import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "@/components/icons";
import { OfficerShell } from "@/components/shell";
import { StatusPill } from "@/components/ui";
import { listApplicationsForProvider, type Application } from "@/lib/db";
import { eligibleFor, meets } from "@/lib/eligibility";
import { formatDate, getT, num, type Lang, type T } from "@/lib/i18n";
import { getProgramme } from "@/lib/programmes";
import { requireOfficer } from "@/lib/session";

export const metadata: Metadata = { title: "Queue" };

const isOpen = (a: Application) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW";
const FILTERS = ["open", "decided", "all"] as const;

export default async function QueuePage({ searchParams }: PageProps<"/review">) {
  const s = await requireOfficer();
  const { lang, t } = await getT();
  const q = (await searchParams).f;
  const f = FILTERS.find((x) => x === q) ?? "open";
  const all = await listApplicationsForProvider(s.sub);
  const open = all.filter(isOpen).length;
  const rows = all.filter((a) => (f === "all" ? true : f === "open" ? isOpen(a) : !isOpen(a)));
  const label = { open: t("filterOpen"), decided: t("filterDecided"), all: t("filterAll") };

  return (
    <OfficerShell t={t} lang={lang} s={s}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.035em] sm:text-[42px]">{t("queueTitle")}</h1>
          <p className="tabular mt-1 text-muted">{t("queueCounts", { open: num(open, lang), decided: num(all.length - open, lang) })}</p>
        </div>
        <nav aria-label={t("colStatus")} className="flex flex-wrap gap-1">
          {FILTERS.map((x) => (
            <Link
              key={x}
              href={x === "open" ? "/review" : `/review?f=${x}`}
              aria-current={f === x ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-muted transition-colors hover:bg-white hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-white sm:px-5"
            >
              {label[x]}
            </Link>
          ))}
        </nav>
      </div>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-[var(--radius-card)] bg-lagoon-tint px-6 py-16 text-center">
          <Inbox width={32} height={32} className="mx-auto text-lagoon" />
          <p className="mx-auto mt-3 max-w-[44ch]">{all.length ? t("queueEmptyFiltered") : t("queueEmpty")}</p>
        </div>
      ) : (
        <>
          {/* Table from md up; stacked rows below. */}
          <div className="mt-6 hidden overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)] md:block">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-lagoon-tint text-sm text-lagoon">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("colApplicant")}</th>
                  <th scope="col" className="px-3 py-3 font-semibold">{t("colProgramme")}</th>
                  <th scope="col" className="px-3 py-3 font-semibold">{t("colEvidence")}</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">{t("colScore")}</th>
                  <th scope="col" className="px-5 py-3 font-semibold">{t("colStatus")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((a) => <Row key={a.id} a={a} t={t} lang={lang} />)}
              </tbody>
            </table>
          </div>
          <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)] md:hidden">
            {rows.map((a) => (
              <li key={a.id} className="relative px-4 py-4">
                <Link prefetch={false} href={`/review/${a.id}`} className="font-semibold after:absolute after:inset-0">{lang === "km" ? a.person_name_km : a.person_name}</Link>
                <p className="text-sm text-muted">{getProgramme(a.service_id)?.title[lang]}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <StatusPill status={a.status} t={t} />
                  <Evidence a={a} t={t} lang={lang} />
                  <span className="tabular ml-auto text-sm font-bold">{num(a.score, lang)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </OfficerShell>
  );
}

function Evidence({ a, t, lang }: { a: Application; t: T; lang: Lang }) {
  const prog = getProgramme(a.service_id);
  const req = prog?.requires ?? [];
  const ok = eligibleFor(a.checks, req, prog?.minGrade);
  const demo = a.checks.some(c => c.detail.method === "CAMDIGIKEY");
  const missing = req.filter((k) => !meets(a.checks.find((c) => c.key === k), prog?.minGrade)).length;
  return (
    <span className={`text-sm font-medium ${ok ? "text-mint-ink" : "text-amber-ink"}`}>
      {ok ? (demo ? t("reviewDemo") : t("requirementsMet")) : t("requirementsMissing", { n: num(missing, lang) })}
    </span>
  );
}

function Row({ a, t, lang }: { a: Application; t: T; lang: Lang }) {
  return (
    <tr className="relative transition-colors hover:bg-mist/60">
      <td className="px-5 py-3.5">
        <Link prefetch={false} href={`/review/${a.id}`} className="font-semibold text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-lagoon">
          {lang === "km" ? a.person_name_km : a.person_name}
        </Link>
        <p className="tabular text-[13px] text-muted">{formatDate(a.created_at, lang)}</p>
      </td>
      <td className="px-3 py-3.5 text-muted">{getProgramme(a.service_id)?.title[lang] ?? a.service_id}</td>
      <td className="px-3 py-3.5"><Evidence a={a} t={t} lang={lang} /></td>
      <td className="tabular px-3 py-3.5 text-right font-bold">{num(a.score, lang)}</td>
      <td className="px-5 py-3.5"><StatusPill status={a.status} t={t} /></td>
    </tr>
  );
}
