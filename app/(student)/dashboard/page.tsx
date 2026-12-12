import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, Check, Cross, Dash, Key } from "@/components/icons";
import { ApplicationRow, Catalogue, InstitutionCard, ProgrammeCard } from "@/components/programmes";
import { StudentShell } from "@/components/shell";
import { btn, card, Ledger, SectionHead, SourceLabel } from "@/components/ui";
import { loadEvidence, loadProgrammes } from "@/lib/camdx";
import { listApplicationsForPerson } from "@/lib/db";
import { eligibleFor } from "@/lib/eligibility";
import { getT, num, type Lang, type T } from "@/lib/i18n";
import { getProgramme, PROVIDERS, type Programme } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Home" };

export default async function Dashboard() {
  const s = await requireStudent();
  const { lang, t } = await getT();
  const apps = listApplicationsForPerson(s.sub);
  const [ev, programmes] = await Promise.all([loadEvidence(s.sub, s.consentId, s.sub, "STUDENT"), loadProgrammes(s.sub, "STUDENT")]);

  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/dashboard"
      band={
        <>
          <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.035em] sm:text-[42px]">
            {t("hello", { name: lang === "km" ? s.nameKm : s.name })}
          </h1>
          <p className="mt-1 text-[17px] text-muted" lang={lang === "km" ? "en" : "km"}>{lang === "km" ? s.name : s.nameKm}</p>
          <Readiness ev={ev} programmes={programmes} t={t} lang={lang} />
        </>
      }
    >
      <section aria-labelledby="programmes" className="scroll-mt-6">
        <SectionHead id="programmes" title={t("programmesFor")} />
        <Catalogue programmes={programmes} t={t} lang={lang} checks={ev.checks} render={p => (
          <ProgrammeCard p={p} checks={ev.checks} app={apps.find(a => a.service_id === p.id)} t={t} lang={lang} />
        )} />
      </section>

      <section aria-labelledby="mine" className="mt-14">
        <SectionHead id="mine" title={t("myApplications")} />
        {apps.length ? (
          <ul className={`divide-y divide-line ${card}`}>
            {apps.map((a) => <ApplicationRow key={a.id} a={a} p={getProgramme(a.service_id)} t={t} lang={lang} />)}
          </ul>
        ) : (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-white/60 px-6 py-8 text-[15px] text-muted">{t("noApplications")}</p>
        )}
      </section>

      <section aria-labelledby="institutions" className="mt-14">
        <SectionHead id="institutions" title={t("institutions")} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.keys(PROVIDERS).filter(id => programmes.some(p => p.providerId === id)).map((id) => (
            <InstitutionCard key={id} id={id} count={programmes.filter((p) => p.providerId === id).length} t={t} lang={lang} />
          ))}
        </ul>
      </section>
    </StudentShell>
  );
}

function Readiness({ ev, programmes, t, lang }: { ev: Awaited<ReturnType<typeof loadEvidence>>; programmes: Programme[]; t: T; lang: Lang }) {
  const found = ev.checks.filter((c) => c.state === "pass").length;
  const missing = ev.checks.some((c) => c.state === "missing" || c.state === "fail");
  const open = programmes.filter((p) => eligibleFor(ev.checks, p.requires, p.minGrade)).length;
  const states = {
    demo: { Icon: Key, color: "bg-lagoon" },
    pass: { Icon: Check, color: "bg-mint-ink" },
    missing: { Icon: Dash, color: "bg-amber-ink" },
    fail: { Icon: Cross, color: "bg-coral-ink" },
  };
  return (
    <section className="mt-6 rounded-[22px] bg-lagoon-tint p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em]">{t("recordsFound", { n: num(found, lang) })}</h2>
          <p className="mt-1 text-[15px] text-lagoon">{t("canApply", { n: num(open, lang), total: num(programmes.length, lang) })}</p>
        </div>
        <Link href="/profile#records" className={btn.primary}>
          {missing ? t("fixMissing") : t("evidenceTitle")} <Arrow width={18} />
        </Link>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/15 pt-5 sm:grid-cols-4">
        {ev.checks.map((c) => {
          const { Icon, color } = states[c.state];
          return (
            <li key={c.key} className="flex items-center gap-2 text-sm font-medium">
              <Icon className={`size-5 shrink-0 rounded-full p-1 text-white ${color}`} strokeWidth={3} />
              {c.state === "demo" ? t("stateLabel_demo") : t(`check_${c.key}`)}<span className="sr-only">{t(`stateLabel_${c.state}`)}</span>
            </li>
          );
        })}
      </ul>
      <details className="mt-3">
        <summary className="py-3 text-sm font-semibold text-lagoon">
          {t("howChecked")} <span className="ml-2 inline-block in-open:hidden"><SourceLabel origin={ev.origin} t={t} lang={lang} /></span>
        </summary>
        <p className="mb-3 max-w-[68ch] text-[15px]">{t("exchangeExplanation")}</p>
        <Ledger checks={ev.checks} t={t} lang={lang} cols />
        <Link href="/activity" className={`${btn.quiet} mt-2`}>{t("navActivity")} <Arrow width={17} /></Link>
      </details>
    </section>
  );
}
