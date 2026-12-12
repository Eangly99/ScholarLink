import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Check as CheckT } from "@/lib/eligibility";
import type { AppStatus } from "@/lib/db";
import { formatDate, kmDigits, num, type Lang, type T } from "@/lib/i18n";
import { logoFor, PROVIDERS } from "@/lib/programmes";
import { Cap, Check, Clock, Cross, Dash, Home, Id, Key, School } from "./icons";
import { SNAPSHOT_DATE } from "@/lib/sandbox";

export const btn = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2 text-center text-[15px] font-medium text-white transition-colors hover:bg-lagoon active:translate-y-px disabled:bg-disabled",
  secondary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-5 py-2 text-center text-[15px] font-medium text-ink transition-colors hover:border-ink hover:bg-mist active:translate-y-px",
  quiet: "inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-[15px] font-semibold text-lagoon hover:text-lagoon-deep",
};

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} lang="en" className="inline-flex min-h-11 shrink-0 items-center gap-2 text-xl font-bold tracking-[-0.04em] sm:text-[23px]">
      <Image src="/logo-mark.png" alt="" width={32} height={34} className="w-7 brightness-0 sm:w-8" />
      ScholarLink
    </Link>
  );
}

const yr = (y: string | number, lang: Lang) => (lang === "km" ? kmDigits(y) : String(y));

const CHECK_ICON = { identity: Id, bacii: Cap, enrollment: School, need: Home };

/** Plain-language result for one check, plus what to do next when it is not verified. */
export function describe(c: CheckT, t: T, lang: Lang): { result: string; next?: string } {
  const d = c.detail;
  switch (c.key) {
    case "identity":
      if (c.state === "demo" || d.method === "CAMDIGIKEY") return { result: t("demoLogin") };
      if (c.state === "pass") return { result: t(`id_${d.method}` as "id_MOI", { score: num(Math.round(Number(d.score) * 100), lang) }) };
      if (c.state === "fail") return { result: t("id_REVOKED"), next: t("id_missingNext") };
      return { result: t("id_missing"), next: t("id_missingNext") };
    case "bacii":
      if (c.state === "pass") return { result: t("bacii_pass", { grade: String(d.grade), year: yr(d.year, lang) }) };
      if (c.state === "fail") return { result: t("bacii_fail", { year: yr(d.year, lang) }), next: t("bacii_failNext") };
      return { result: t("bacii_missing"), next: t("bacii_missingNext") };
    case "enrollment":
      if (c.state === "pass") return { result: t("enroll_pass", { year: yr(d.year, lang) }) };
      return { result: t("enroll_missing"), next: t("enroll_missingNext") };
    case "need":
      if (c.state === "pass")
        return { result: t("need_pass", { programme: t(`prog_${d.programme}` as "prog_IDPOOR"), date: formatDate(String(d.validUntil), lang) }) };
      return { result: t("need_missing"), next: t("need_missingNext") };
  }
}

const MEDALLION = {
  demo: { cls: "bg-lagoon-tint text-lagoon", Icon: Key },
  pass: { cls: "bg-mint-tint text-mint-ink", Icon: Check },
  fail: { cls: "bg-coral-tint text-coral-ink", Icon: Cross },
  missing: { cls: "bg-amber-tint text-amber-ink", Icon: Dash },
} as const;

/** The signature row: a fact and its state, in plain words. */
export function EvidenceRow({ c, t, lang, tag, after }: { c: CheckT; t: T; lang: Lang; tag?: ReactNode; after?: ReactNode }) {
  const { result, next } = describe(c, t, lang);
  const state = c.detail.method === "CAMDIGIKEY" ? "demo" : c.state;
  const m = MEDALLION[state];
  const KindIcon = CHECK_ICON[c.key];
  return (
    <li id={c.key} className="animate-arrive flex scroll-mt-24 gap-3 bg-white p-4 sm:gap-4 sm:px-6">
      <span className={`mt-1 grid size-9 shrink-0 place-items-center rounded-full ${m.cls}`}>
        <m.Icon width={18} height={18} strokeWidth={2.25} />
        <span className="sr-only">{t(`stateLabel_${state}`)}</span>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <KindIcon width={15} height={15} />
            {t(`check_${c.key}`)}
          </span>
          {tag}
          <span className="ml-auto text-[13px] font-medium text-lagoon">{c.source}</span>
        </div>
        <p className="mt-1 text-base leading-snug font-semibold text-ink">{result}</p>
        {c.recordId && <p className="mt-1 text-[13px] text-muted">{c.recordId}</p>}
        {next && <p className="mt-1.5 max-w-[62ch] text-sm text-muted">{next}</p>}
        {after}
      </div>
    </li>
  );
}

export const card = "overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]";

export function SourceLabel({ origin, lang, t }: { origin: "api" | "snapshot"; lang: Lang; t: T }) {
  return <span className="text-[13px] font-medium text-lagoon">{t(origin === "api" ? "sandboxApi" : "sandboxSnapshot")} · {formatDate(SNAPSHOT_DATE, lang)}</span>;
}

/** Hairlines come from the 1px gaps over a Line ground, so the same list reflows into columns cleanly. */
export function Ledger({ checks, t, lang, tags, after, cols = false }: { checks: CheckT[]; t: T; lang: Lang; tags?: (c: CheckT) => ReactNode; after?: (c: CheckT) => ReactNode; cols?: boolean }) {
  return (
    <>
      {checks[0]?.origin && <p className="mb-2"><SourceLabel origin={checks[0].origin} lang={lang} t={t} /></p>}
      <ul className={`grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line shadow-[var(--shadow-card)] ${cols && checks.length % 2 === 0 ? "md:grid-cols-2" : ""}`}>
        {checks.map((c) => (
          <EvidenceRow key={c.key} c={c} t={t} lang={lang} tag={tags?.(c)} after={after?.(c)} />
        ))}
      </ul>
    </>
  );
}

/** Round photo, or initials on brand blue until the student adds one. */
export function Avatar({ photo, name, size = 40 }: { photo: string | null; name: string; size?: number }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span
      aria-hidden
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-lagoon font-bold text-white"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {photo ? <Image src={photo} alt="" fill unoptimized sizes={`${size}px`} className="object-cover" /> : initials}
    </span>
  );
}

/** Institution crest: an authored monogram tile until the institution supplies its own logo. */
export function Crest({ id, size = 44 }: { id: string; size?: number }) {
  const p = PROVIDERS[id];
  if (!p) return null;
  const logo = logoFor(id);
  return (
    <span
      aria-hidden
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[28%] font-extrabold tracking-[-0.03em] text-white ${logo ? "border border-line bg-white" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16),0_1px_2px_rgb(13_33_54/0.16)]"}`}
      style={{ width: size, height: size, background: logo ? undefined : p.hue, fontSize: Math.round(size * (p.mono.length > 2 ? 0.3 : 0.38)) }}
    >
      {logo ? <Image src={logo} alt="" fill sizes={`${size}px`} unoptimized={logo.endsWith(".svg")} className="object-contain p-[12%]" /> : p.mono}
    </span>
  );
}

const STATUS = {
  SUBMITTED: { cls: "bg-lagoon-tint text-lagoon", Icon: Clock },
  UNDER_REVIEW: { cls: "bg-amber-tint text-amber-ink", Icon: Clock },
  APPROVED: { cls: "bg-mint-tint text-mint-ink", Icon: Check },
  REJECTED: { cls: "bg-coral-tint text-coral-ink", Icon: Cross },
} as const;

export function StatusPill({ status, t }: { status: AppStatus; t: T }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap ${s.cls}`}>
      <s.Icon width={14} height={14} strokeWidth={2.25} />
      {t(`status_${status}`)}
    </span>
  );
}

export function Pill({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap ${ok ? "bg-mint-tint text-mint-ink" : "bg-amber-tint text-amber-ink"}`}>
      {ok ? <Check width={14} height={14} strokeWidth={2.25} /> : <Dash width={14} height={14} strokeWidth={2.25} />}
      {children}
    </span>
  );
}

export function SectionHead({ id, title, body, action }: { id?: string; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="text-[23px] leading-tight font-semibold tracking-[-0.03em] text-ink sm:text-[26px]">{title}</h2>
        {body && <p className="mt-1 text-[15px] text-muted">{body}</p>}
      </div>
      {action}
    </div>
  );
}
