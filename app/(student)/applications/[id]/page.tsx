import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Back, Check } from "@/components/icons";
import { StudentShell } from "@/components/shell";
import { Timeline } from "@/components/timeline";
import { SubmittedDocuments } from "@/components/documents";
import { btn, Crest, Ledger, StatusPill } from "@/components/ui";
import { getApplication } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getProgramme, PROVIDERS } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Application" };

export default async function ApplicationPage({ params, searchParams }: PageProps<"/applications/[id]">) {
  const s = await requireStudent();
  const { id } = await params;
  const { sent } = await searchParams;
  const a = await getApplication(id);
  if (!a || a.person_id !== s.sub) notFound(); // never reveal whether someone else's id exists
  const { lang, t } = await getT();
  const p = getProgramme(a.service_id);
  const provider = PROVIDERS[a.provider_id]?.[lang] ?? a.provider_id;

  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/applications"
      band={
        <>
          <Link href="/applications" className={btn.quiet}>
            <Back width={18} height={18} />
            {t("navApplications")}
          </Link>
          <div className="mt-2 flex items-start gap-4 sm:items-center">
            <Crest id={p?.campus ?? a.provider_id} size={56} />
            <div className="min-w-0">
              <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{p?.title[lang] ?? a.service_id}</h1>
              <p className="mt-1.5 text-muted">{p?.campus && `${p.campus} · `}{provider}</p>
            </div>
          </div>
          <div className="mt-4"><StatusPill status={a.status} t={t} /></div>
        </>
      }
    >
      {sent === "1" && (
        <p role="status" className="animate-arrive mb-6 flex items-start gap-3 rounded-[var(--radius-card)] bg-mint-tint px-4 py-3.5 font-medium text-mint-ink">
          <Check className="mt-0.5 shrink-0" strokeWidth={2.25} />
          {t("justSent")}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <section aria-labelledby="progress" className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)] lg:self-start">
          <h2 id="progress" className="sr-only">{t("statusTitle")}</h2>
          <Timeline a={a} provider={provider} t={t} lang={lang} />
          {(a.status === "APPROVED" || a.status === "REJECTED") && (
            <div className="mt-6 border-t border-line pt-5">
              <p className={`font-semibold ${a.status === "APPROVED" ? "text-mint-ink" : "text-ink"}`}>
                {t(a.status === "APPROVED" ? "approvedLead" : "rejectedLead", { provider })}
              </p>
              {a.reviewer_note && (
                <>
                  <h3 className="mt-4 text-sm font-semibold text-muted">{t("reviewerNote")}</h3>
                  <p className="mt-1 text-[15px] whitespace-pre-line">{a.reviewer_note}</p>
                </>
              )}
            </div>
          )}
        </section>

        <section aria-labelledby="snapshot">
          <h2 id="snapshot" className="mb-4 text-lg font-bold tracking-[-0.01em]">{t("evidenceSnapshot")}</h2>
          <Ledger checks={a.checks} t={t} lang={lang} />
          <SubmittedDocuments id={a.id} t={t} />
          {a.motivation && (
            <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-white p-5">
              <h3 className="text-sm font-semibold text-muted">{t("yourStatement")}</h3>
              <p className="mt-1 max-w-[65ch] text-[15px] whitespace-pre-line">{a.motivation}</p>
            </div>
          )}
        </section>
      </div>
    </StudentShell>
  );
}
