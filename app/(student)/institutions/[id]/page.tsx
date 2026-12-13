import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Back } from "@/components/icons";
import { ProgrammeCard } from "@/components/programmes";
import { StudentShell } from "@/components/shell";
import { btn, Crest, SectionHead } from "@/components/ui";
import { loadEvidence, loadProgrammes } from "@/lib/camdx";
import { listApplicationsForPerson } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { PROVIDERS } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Institution" };

export default async function InstitutionPage({ params }: PageProps<"/institutions/[id]">) {
  const s = await requireStudent();
  const { id } = await params;
  const p = Object.hasOwn(PROVIDERS, id) ? PROVIDERS[id] : undefined;
  if (!p) notFound();
  const { lang, t } = await getT();
  const [ev, all] = await Promise.all([loadEvidence(s.sub, s.consentId, s.sub, "STUDENT"), loadProgrammes(s.sub, "STUDENT")]);
  const programmes = all.filter((x) => x.providerId === id);
  const apps = await listApplicationsForPerson(s.sub);

  return (
    <StudentShell t={t} lang={lang} active="/dashboard">
      <Link href="/dashboard" className={btn.quiet}>
        <Back width={18} height={18} />
        {t("back")}
      </Link>

      <article className="mt-3 flex flex-col gap-5 rounded-[22px] bg-lagoon-tint p-6 sm:flex-row sm:gap-7 sm:p-8">
        <Crest id={id} size={72} />
        <div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{p[lang]}</h1>
          <p className="mt-1 text-lagoon"><span lang={lang === "km" ? "en" : "km"}>{lang === "km" ? p.en : p.km}</span> · {t(`inst_${p.type}`)}</p>
          <p className="mt-4 max-w-[62ch] text-[15px]">{t("instAbout")}</p>
        </div>
      </article>

      <section aria-labelledby="open" className="mt-12">
        <SectionHead id="open" title={t("openProgrammes")} />
        <ul className="grid gap-5 md:grid-cols-2">
          {programmes.map((x) => (
            <ProgrammeCard key={x.id} p={x} checks={ev.checks} app={apps.find((a) => a.service_id === x.id)} t={t} lang={lang} />
          ))}
        </ul>
      </section>
    </StudentShell>
  );
}
