import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { setLang, signOut } from "@/app/actions";
import type { Lang, T } from "@/lib/i18n";
import type { Session } from "@/lib/session";
import { getSession } from "@/lib/session";
import { photoUrl } from "@/lib/db";
import { Chevron, Eye, Globe, Home, List, Logout, User as UserIcon } from "./icons";
import { LiveRefresh } from "./live-refresh";
import { Avatar, Crest, Logo } from "./ui";

const MENU_ITEM = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-ink transition-colors hover:bg-mist";

export function LangToggle({ lang, t, menu = false }: { lang: Lang; t: T; menu?: boolean }) {
  return (
    <form action={setLang}>
      <button
        name="lang"
        value={lang === "km" ? "en" : "km"}
        aria-label={`${t("langSwitch")} · ${t("langSwitchLabel")}`}
        lang={lang === "km" ? "en" : "km"}
        className={menu ? MENU_ITEM : "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-ink/5"}
      >
        <Globe width={18} height={18} className={menu ? "text-muted" : ""} />
        {t("langSwitch")}
      </button>
    </form>
  );
}

function SignOut({ t, menu = false }: { t: T; menu?: boolean }) {
  return (
    <form action={signOut}>
      <button aria-label={t("signOut")} className={menu ? MENU_ITEM : "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:bg-ink/5"}>
        <Logout width={18} height={18} className={menu ? "text-muted" : ""} />
        <span className={menu ? "" : "max-sm:sr-only"}>{t("signOut")}</span>
      </button>
    </form>
  );
}

const STUDENT_NAV = [
  { href: "/dashboard", key: "navHome", Icon: Home },
  { href: "/applications", key: "navApplications", Icon: List },
  { href: "/activity", key: "navActivity", Icon: Eye },
] as const;

export function StudentShell({ t, lang, active, band, children }: { t: T; lang: Lang; active: string; band?: ReactNode; children: ReactNode }) {
  return (
    <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0">
      <LiveRefresh />
      <header>
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4 sm:px-6">
          <Logo href="/dashboard" />
          <nav aria-label={t("appName")} className="ml-auto hidden gap-1 md:flex">
            {STUDENT_NAV.map(({ href, key, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={active === href ? "page" : undefined}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors hover:bg-white aria-[current=page]:bg-ink aria-[current=page]:text-white"
              >
                <Icon width={18} height={18} />
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center">
            <AccountMenu t={t} lang={lang} />
          </div>
        </div>
        {band && <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6 sm:pt-7">{band}</div>}
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <ViewTransition enter="slide-up" default="none">{children}</ViewTransition>
      </main>
      <Footer t={t} />
      <nav aria-label={t("appName")} className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm rounded-full bg-ink p-1.5 shadow-[var(--shadow-lift)] md:hidden">
        <ul className="grid grid-cols-[1fr_1.2fr_1fr]">
          {STUDENT_NAV.map(({ href, key, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active === href ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium text-white outline-offset-[-3px] focus-visible:outline-lagoon-tint aria-[current=page]:bg-white aria-[current=page]:text-ink [:lang(km)_&]:text-[13px]"
              >
                <Icon width={22} height={22} />
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/** Top-right account control: the student's photo opens a menu with their profile, language and sign out. */
async function AccountMenu({ t, lang }: { t: T; lang: Lang }) {
  const s = await getSession();
  if (!s) return null;
  const photo = await photoUrl(s.sub);
  const [name, other] = lang === "km" ? [s.nameKm, s.name] : [s.name, s.nameKm];
  return (
    <>
      <button
        popoverTarget="account-menu"
        aria-label={t("accountMenu")}
        className="flex min-h-11 items-center gap-2 rounded-full p-1 text-sm font-medium transition-colors hover:bg-white lg:pl-3"
      >
        <span className="max-w-40 truncate max-lg:hidden">{name}</span>
        <Chevron width={16} height={16} className="text-muted max-lg:hidden" />
        <Avatar photo={photo} name={s.name} size={38} />
      </button>
      <div id="account-menu" popover="auto" className="account-menu w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-2 text-ink shadow-[var(--shadow-lift)]">
        <div className="flex items-center gap-3 px-3 pt-3 pb-4">
          <Avatar photo={photo} name={s.name} size={48} />
          <div className="min-w-0">
            <p className="truncate font-bold">{name}</p>
            <p className="truncate text-sm text-muted" lang={lang === "km" ? "en" : "km"}>{other}</p>
          </div>
        </div>
        <div className="flex flex-col gap-0.5 border-t border-line pt-2">
          <Link href="/profile" className={MENU_ITEM}>
            <UserIcon width={18} height={18} className="text-muted" />
            {t("myProfile")}
          </Link>
          <LangToggle lang={lang} t={t} menu />
          <SignOut t={t} menu />
        </div>
      </div>
    </>
  );
}

export function OfficerShell({ t, lang, s, children }: { t: T; lang: Lang; s: Session; children: ReactNode }) {
  const org = lang === "km" ? s.nameKm : s.name;
  return (
    <>
      <LiveRefresh />
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-y-3 px-4 py-4 sm:px-6">
          <Logo href="/review" />
          <div className="order-last flex w-full items-center gap-3 text-sm font-medium md:order-none md:ml-6 md:w-auto md:max-w-[42%] md:border-l md:border-line md:pl-6">
            <Crest id={s.sub} size={36} />{org}
          </div>
          <div className="ml-auto flex items-center">
            <LangToggle lang={lang} t={t} />
            <SignOut t={t} />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-12">
        <ViewTransition enter="slide-up" default="none">{children}</ViewTransition>
      </main>
      <Footer t={t} wide />
    </>
  );
}

function Footer({ t, wide = false }: { t: T; wide?: boolean }) {
  return (
    <footer className={`mx-auto px-4 pt-4 pb-10 sm:px-6 ${wide ? "max-w-6xl" : "max-w-5xl"}`}>
      <p className="max-w-[70ch] text-[13px] leading-relaxed text-muted">{t("sandboxNote")}</p>
    </footer>
  );
}
