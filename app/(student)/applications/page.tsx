import type { Metadata } from "next";
import Link from "next/link";
import { ApplicationRow } from "@/components/programmes";
import { StudentShell } from "@/components/shell";
import { btn } from "@/components/ui";
import { listApplicationsForPerson } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getProgramme } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const s = await requireStudent();
  const { lang, t } = await getT();
  const apps = await listApplicationsForPerson(s.sub);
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
    </StudentShell>
  );
}

