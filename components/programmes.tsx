import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Application } from "@/lib/db";
import { eligibleFor, meets, type Check as CheckT } from "@/lib/eligibility";
import { formatDate, num, type Lang, type T } from "@/lib/i18n";
import { CAMPUSES, PROVIDERS, type Programme, type getProgramme } from "@/lib/programmes";
import { Arrow, Check, Dash, Paperclip, Pin } from "./icons";
import { CampusDistance, Explorer } from "./explorer";
import { card, Crest, Pill, StatusPill } from "./ui";

export function discoveryLabels(t: T, lang: Lang) {
  return {
    search: t("search"), placeholder: t("searchHint"), filters: t("filters"), origin: t("origin"), locate: t("locate"), locating: t("locating"),
    locationError: t("locationError"), distanceNote: t("distanceNote"), km: t("km"), radius: t("radius"),
    anyDistance: t("anyDistance"), sort: t("sort"), nearest: t("nearest"), soonest: t("soonest"),
    recommended: t("recommended"), featured: t("featured"), eligible: t("onlyEligible"), paperless: t("noUploads"),
    filterKind: t("filterKind"), all: t("filterAll"), public: t("kindPublic"), private: t("kindPrivate"),
    reset: t("reset"), noResults: t("noResults"), results: t("results"),
    ranges: [5, 10, 25, 50, 100, 250].map(km => ({ km, label: t("within", { km: num(km, lang) }) })),
  };
}

export function Catalogue({ programmes, t, lang, checks, render }: {
  programmes: Programme[]; t: T; lang: Lang; checks?: CheckT[]; render: (p: Programme) => ReactNode;
}) {
  const items = programmes.map(p => {
    const campus = CAMPUSES[p.campus];
    const provider = PROVIDERS[p.providerId];
    return {
      id: p.id, kind: p.kind, point: campus.point, closes: p.closes, paperless: !p.documents.length,
      eligible: !!checks && eligibleFor(checks, p.requires, p.minGrade),
      keywords: [p.campus, campus.en, campus.km, campus.city.en, campus.city.km, provider.en, provider.km,
        p.title.en, p.title.km, p.award.en, p.award.km, p.who.en, p.who.km].join(" "),
      content: render(p),
    };
  });
  return <Explorer items={items} labels={discoveryLabels(t, lang)} lang={lang} student={!!checks} />;
}

export function CampusLine({ p, lang }: { p: Programme; lang: Lang }) {
  const campus = CAMPUSES[p.campus];
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
      <span>{campus[lang]} ({p.campus})</span>
      <span className="inline-flex items-center gap-1"><Pin width={14} height={14} />{campus.city[lang]}<CampusDistance /></span>
    </span>
  );
}

export function DocumentList({ p, t }: { p: Programme; t: T }) {
  return (
    <p className="mt-3 flex items-start gap-2 text-sm">
      <Paperclip width={16} className="shrink-0" />
      {p.documents.length ? p.documents.map(key => t(`doc_${key}`)).join(" · ") : t("noUploads")}
    </p>
  );
}

export function ProgrammeCard({ p, checks, app, t, lang }: { p: Programme; checks: CheckT[]; app?: Application; t: T; lang: Lang }) {
  const ok = eligibleFor(checks, p.requires, p.minGrade);
  const href = app ? `/applications/${app.id}` : `/apply/${p.id}`;
  const apply = !app && ok;
  return (
    <li className={`group relative flex flex-col transition-colors hover:border-line-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-lagoon ${card}`}>
      <div className="relative m-2 mb-0">
        <Image src={p.image} alt="" width={864} height={490} unoptimized className="h-40 w-full rounded-xl object-cover object-[50%_35%] sm:h-48" />
        <span className="absolute top-3 left-3 inline-flex rounded-full bg-white">
          {app ? <StatusPill status={app.status} t={t} /> : <Pill ok={ok}>{ok ? t("eligible") : t("notEligible")}</Pill>}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 sm:px-6">
        <div className="mt-4 flex items-start gap-3">
          <Crest id={p.campus} size={44} />
          <div className="min-w-0">
            <h3 className="text-[21px] leading-tight font-semibold tracking-[-0.025em]">
              <Link href={href} prefetch={false} className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline">{p.title[lang]}</Link>
            </h3>
            <CampusLine p={p} lang={lang} />
            <p className="mt-1 text-[13px] text-muted">{p.kind === "PUBLIC" ? t("kindPublic") : t("kindPrivate")} · {t("demo")}{p.source === "CAMDX" && " · MOEYS"}</p>
          </div>
        </div>
        <p className="mt-4 font-semibold">{p.award[lang]}</p>
        <div className="mb-5">
          <p className="mt-1 text-[15px] leading-relaxed text-muted">{p.who[lang]}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2" aria-label={t("requires")}>
            {p.requires.map((k) => {
              const c = checks.find((c) => c.key === k);
              const pass = meets(c, p.minGrade);
              return (
                <li key={k} className={`inline-flex items-center gap-1 text-[13px] font-medium ${pass ? "text-mint-ink" : "text-amber-ink"}`}>
                  {pass ? <Check width={15} height={15} strokeWidth={2.5} /> : <Dash width={15} height={15} strokeWidth={2.5} />}
                  {k === "identity" && checks.some(c => c.state === "demo") ? t("stateLabel_demo") : k === "bacii" && p.minGrade ? t("reqGrade", { grade: p.minGrade }) : t(`check_${k}`)}
                  {c?.state !== "demo" && <span className="sr-only">{t(pass ? "stateLabel_pass" : !c || c.state === "missing" ? "stateLabel_missing" : "stateLabel_fail")}</span>}
                </li>
              );
            })}
          </ul>
          <DocumentList p={p} t={t} />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="tabular text-sm text-muted">{t("closes", { date: formatDate(p.closes, lang) })}</span>
          <span aria-hidden className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${apply ? "bg-ink text-white group-hover:bg-lagoon" : "border border-line-strong group-hover:bg-mist"}`}>
            {apply ? t("apply") : t("view")}
            <Arrow width={16} height={16} />
          </span>
        </div>
      </div>
    </li>
  );
}

export function ApplicationRow({ a, p, t, lang }: { a: Application; p?: ReturnType<typeof getProgramme>; t: T; lang: Lang }) {
  return (
    <li className="relative flex flex-wrap items-center gap-x-4 gap-y-2 bg-white px-5 py-4 transition-colors hover:bg-mist/50 sm:px-6">
      {p && <Crest id={p.campus ?? p.providerId} size={40} />}
      <div className="min-w-0 flex-1">
        <Link href={`/applications/${a.id}`} className="font-semibold text-ink after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-lagoon">
          {p?.title[lang] ?? a.service_id}
        </Link>
        <p className="tabular text-sm text-muted">{p?.campus && `${p.campus} · `}{t("submittedOn", { date: formatDate(a.created_at, lang) })}</p>
      </div>
      <StatusPill status={a.status} t={t} />
    </li>
  );
}

/** Institution card for the "who offers them" rail and the profile link. */
export function InstitutionCard({ id, count, t, lang }: { id: string; count: number; t: T; lang: Lang }) {
  const p = PROVIDERS[id];
  return (
    <li>
      <Link
        href={`/institutions/${id}`}
        className="group flex h-full items-center gap-3.5 rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-[var(--shadow-lift)]"
      >
        <Crest id={id} size={44} />
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold text-ink">{p[lang]}</span>
          <span className="mt-0.5 block text-[13px] text-muted">
            {t(`inst_${p.type}`)} · {count === 1 ? t("programmesCountOne") : t("programmesCount", { n: num(count, lang) })}
          </span>
        </span>
        <Arrow width={16} height={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-lagoon" />
      </Link>
    </li>
  );
}
