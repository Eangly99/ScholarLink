import type { Metadata } from "next";
import { signInOfficer, signInStudent } from "@/app/actions";
import { LangToggle } from "@/components/shell";
import { Arrow } from "@/components/icons";
import { Crest, Logo } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { DEMO_STUDENTS, PROGRAMMES, PROVIDERS } from "@/lib/programmes";
import { listProvidersWithApplications } from "@/lib/db";

export const metadata: Metadata = { title: "CamDigiKey" };

const initials = (name: string) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join("");

export default async function CamDigiKeyPage({ searchParams }: PageProps<"/auth/camdigikey">) {
  const { lang, t } = await getT();
  const { programme } = await searchParams;
  const choice = PROGRAMMES.find(p => p.id === programme);
  const withApps = await listProvidersWithApplications();

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <LangToggle lang={lang} t={t} />
      </div>
      <main id="main" className="mx-auto grid w-full max-w-5xl items-start gap-6 px-4 pt-4 pb-12 sm:px-6 md:grid-cols-[2fr_3fr] md:gap-10 md:pt-10 lg:gap-16">
        <div>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] lg:text-5xl">{t("cdkTitle")}</h1>
          {choice && <p className="mt-4 font-semibold">{choice.campus} · {choice.title[lang]}</p>}
          <p className="mt-3 max-w-[48ch] text-muted sm:text-lg">{t("cdkLead")}</p>
          <p className="mt-5 rounded-2xl bg-lagoon-tint p-4 text-sm text-lagoon">
            <strong className="mb-1 block text-ink">{t("cdkMock")}</strong>{t("sandboxNote")}
          </p>
        </div>
        <div className="space-y-8">
          <section aria-labelledby="students">
            <h2 id="students" className="mb-3 text-xl font-semibold tracking-[-0.02em]">{t("cdkStudents")}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {DEMO_STUDENTS.map(s => {
                const [primary, secondary] = lang === "km" ? [s.nameKm, s.name] : [s.name, s.nameKm];
                return (
                  <li key={s.id}>
                    <form action={signInStudent}>
                      <input type="hidden" name="personId" value={s.id} />
                      {choice && <input type="hidden" name="programme" value={choice.id} />}
                      <button
                        aria-label={t("cdkContinueAs", { name: primary })}
                        className="group flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-mist focus-visible:-outline-offset-2 disabled:opacity-75 sm:px-5"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lagoon-tint text-sm font-bold text-lagoon">
                          {initials(s.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold text-ink">{primary}</span>
                          <span className="mt-0.5 block text-sm text-muted">
                            {secondary} · {s.hint[lang]}
                          </span>
                        </span>
                        <Arrow className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-lagoon" />
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="reviewers">
            <h2 id="reviewers" className="mb-3 text-xl font-semibold tracking-[-0.02em]">{t("cdkReviewers")}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {Object.entries(PROVIDERS).filter(([id]) => PROGRAMMES.some(p => p.providerId === id) || withApps.has(id)).map(([id, name]) => (
                <li key={id}>
                  <form action={signInOfficer}>
                    <input type="hidden" name="orgId" value={id} />
                    <button className="group flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-mist focus-visible:-outline-offset-2 sm:px-5">
                      <Crest id={id} />
                      <span className="min-w-0 flex-1 font-semibold">{name[lang]}</span>
                      <Arrow className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-lagoon" />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
