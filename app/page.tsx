import Image from "next/image";
import Link from "next/link";
import { Arrow, Cap, Check, Eye, Home, Id, List, School, Shield } from "@/components/icons";
import { LangToggle } from "@/components/shell";
import { CampusLine, Catalogue, DocumentList } from "@/components/programmes";
import { btn, Logo } from "@/components/ui";
import { formatDate, getT, num, type Lang, type T } from "@/lib/i18n";
import { PROGRAMMES, PROVIDERS } from "@/lib/programmes";
import { getSession } from "@/lib/session";
import styles from "./page.module.css";

const records = [
  { Icon: Id, key: "check_identity" },
  { Icon: Cap, key: "check_bacii" },
  { Icon: School, key: "check_enrollment" },
  { Icon: Home, key: "check_need" },
] as const;

function StudentPreview({ lang, t }: { lang: Lang; t: T }) {
  const programme = PROGRAMMES[0];
  return (
    <figure className={styles.phone} aria-label={t("exampleLabel")}>
      <div className={styles.screen}>
        <div className={styles.status} aria-hidden>
          9:41
          <svg viewBox="0 0 68 14" fill="currentColor">
            <path d="M0 12V9h3v3zm5 0V7h3v5zm5 0V4h3v8zm5 0V1h3v11zM21 5q8-8 16 0l-2 2q-6-6-12 0zm3 3q5-5 10 0l-2 2q-3-3-6 0zm3 3q2-2 4 0l-2 2z"/>
            <rect x="41" y="1" width="24" height="12" rx="3" fill="none" stroke="currentColor"/>
            <rect x="43" y="3" width="20" height="8" rx="1.5"/><path d="M66 5h2v4h-2z"/>
          </svg>
        </div>
        <div className={styles.greeting}>
          {t("hello", { name: t("exampleName") })}
          <Image src="/portrait.webp" alt="" width={40} height={40} unoptimized />
        </div>
        <div className={styles.records}>
          <div className="mb-[.45em] flex items-center justify-between font-semibold">
            {t("evidenceTitle")}
            <span className="text-[.8em]">{num(4, lang)}/{num(4, lang)}</span>
          </div>
          {records.map(({ Icon, key }) => (
            <div key={key} className={styles.record}>
              <Icon />{t(key)}<Check strokeWidth={3} />
            </div>
          ))}
          <span className="sr-only">{t("checked")}</span>
        </div>
        <p className={styles.forYou}>{t("programmesFor")}</p>
        <div className={styles.feature}>
          <Image src={programme.image} alt="" width={864} height={490} unoptimized loading="eager" />
          <div className={styles.qualified}><Check strokeWidth={2.5} />{t("eligible")}</div>
          <p>{programme.title[lang]}</p>
          <div className="flex items-center justify-between text-[.79em] text-muted">
            {programme.award[lang]} <Arrow />
          </div>
        </div>
        <div className={styles.tabs} aria-hidden><Home /><List /><Eye /></div>
      </div>
    </figure>
  );
}

export default async function Landing({ searchParams }: PageProps<"/">) {
  const { lang, t } = await getT();
  const s = await getSession();
  const declined = (await searchParams).declined === "1";
  const home = s ? (s.role === "OFFICER" ? "/review" : "/dashboard") : "/auth/camdigikey";
  const action = s ? t("heroCtaBack") : t("heroCta");
  const steps = [
    [t("how1Title"), t("how1Body")],
    [t("how2Title"), t("how2Body")],
    [t("how3Title"), t("how3Body")],
  ];

  return (
    <div className={styles.landing}>
      <header className={styles.header}>
        <Logo />
        <nav className={styles.nav}>
          <a href="#how">{t("howNav")}</a>
          <a href="#open">{t("heroTitle")}</a>
          {!s && <Link href="/auth/camdigikey#reviewers">{t("heroSecondary")}<Arrow className="-rotate-45" width={16} /></Link>}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:gap-4">
          <LangToggle lang={lang} t={t} />
          <Link href={home} className="hidden min-h-11 items-center gap-3 rounded-full border border-ink px-6 font-medium transition-colors hover:bg-ink hover:text-white sm:flex">
            {s ? t("navHome") : t("signIn")} <Arrow width={18} className="-rotate-45" />
          </Link>
        </div>
      </header>
      <main id="main">
        <div className={styles.hero}>
          <h1>{t("heroTitle")} <em>{t("heroAccent")}</em></h1>
          <div className={styles.panel}>
            <svg className={styles.stroke} aria-hidden viewBox="0 0 1300 370" preserveAspectRatio="none">
              <path d="M-55 296C196 467 485 349 613 148C677 47 648 139 604 241C547 375 757 210 868 174S1090 78 1080 152S965 311 1131 263S1262 163 1381 194" fill="none" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
            </svg>
            <div className={styles.copy}>
              <p>{t("heroBody")}</p>
              {declined && <p role="status" className="mt-4 font-semibold">{t("consentDeclined")}</p>}
              <Link href={home} className={styles.cta}>{action}<Arrow width={22} height={22} /></Link>
              <a href="#open" className={styles.browse}><Arrow className="rotate-90" />{t("browse")}</a>
            </div>
          </div>
          <StudentPreview lang={lang} t={t} />
        </div>
        <div className={styles.sections}>
          <section aria-labelledby="how" className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-24">
            <h2 id="how">{t("howTitle")}</h2>
            <ol className="divide-y divide-line">
              {steps.map(([title, body], i) => (
                <li key={title} className="flex gap-5 py-6 first:pt-0 last:pb-0">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lagoon-tint font-medium">{num(i + 1, lang)}</span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.02em]">{title}</h3>
                    <p className="mt-1 text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="open">
            <h2 id="open">{t("programmesTitle")}</h2>
            <p className="mt-3 text-muted">{t("programmesBody")}</p>
            <Catalogue programmes={PROGRAMMES} t={t} lang={lang} render={p => (
                <li key={p.id}>
                  <details className={styles.detail}>
                    <summary>
                      <Image src={p.image} alt="" width={128} height={84} unoptimized />
                      <span className="flex-1">
                        <span className="block text-lg leading-snug font-semibold tracking-[-0.02em] sm:text-xl">{p.title[lang]}</span>
                        <CampusLine p={p} lang={lang} />
                      </span>
                      <span className="text-sm text-muted max-md:hidden">{t("closes", { date: formatDate(p.closes, lang) })}</span>
                      <span aria-hidden className={styles.plus} />
                    </summary>
                    <div className="pb-6 md:pl-[152px]">
                      <p className="font-semibold">{p.award[lang]}</p>
                      <p className="mt-2 max-w-[58ch]">{p.who[lang]}</p>
                      <DocumentList p={p} t={t} />
                      <p className="mt-2 text-sm text-muted md:hidden">{t("closes", { date: formatDate(p.closes, lang) })}</p>
                      <p className="mt-2 text-sm text-muted">{PROVIDERS[p.providerId][lang]} · {p.kind === "PUBLIC" ? t("kindPublic") : t("kindPrivate")} · {t("demo")}</p>
                      <Link href={!s ? `/auth/camdigikey?programme=${p.id}` : s.role === "STUDENT" ? `/apply/${p.id}` : home} className={`${btn.primary} mt-4`}>
                        {s?.role === "STUDENT" ? t("view") : action} <Arrow />
                      </Link>
                    </div>
                  </details>
                </li>
            )} />
          </section>
          <section aria-labelledby="trust" className="flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-[42rem]">
              <Shield width={36} height={36} className="mb-4" />
              <h2 id="trust">{t("trustTitle")}</h2>
              <p className="mt-4 text-muted">{t("trustBody")}</p>
            </div>
            <Link href={home} className={btn.primary}>{action}<Arrow /></Link>
          </section>
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-8">
            <Logo />
            <p className="max-w-[65ch] text-sm text-muted">{t("sandboxNote")}</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
