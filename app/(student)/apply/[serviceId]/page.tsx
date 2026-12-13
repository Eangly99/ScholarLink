import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { submitApplication } from "@/app/actions";
import { Arrow, Back, Check } from "@/components/icons";
import { DocumentField } from "@/components/file-button";
import { CampusLine, DocumentList } from "@/components/programmes";
import { StudentShell } from "@/components/shell";
import { Submit } from "@/components/submit";
import { btn, Crest, Ledger, SectionHead } from "@/components/ui";
import { loadEvidence, loadProgrammes } from "@/lib/camdx";
import { listApplicationsForPerson } from "@/lib/db";
import { eligibleFor, meets } from "@/lib/eligibility";
import { formatDate, getT } from "@/lib/i18n";
import { PROVIDERS } from "@/lib/programmes";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "Apply" };

export default async function ApplyPage({ params, searchParams }: PageProps<"/apply/[serviceId]">) {
  const s = await requireStudent();
  const { serviceId } = await params;
  const { err } = await searchParams;
  const { lang, t } = await getT();
  const [programmes, ev] = await Promise.all([loadProgrammes(s.sub, "STUDENT"), loadEvidence(s.sub, s.consentId, s.sub, "STUDENT")]);
  const p = programmes.find((x) => x.id === decodeURIComponent(serviceId));
  if (!p) notFound();

  const provider = PROVIDERS[p.providerId][lang];
  const existing = (await listApplicationsForPerson(s.sub)).find((a) => a.service_id === p.id);
  const ok = eligibleFor(ev.checks, p.requires, p.minGrade);
  const missing = p.requires.filter((k) => !meets(ev.checks.find((c) => c.key === k), p.minGrade));
  // Required checks first, the rest after: the order the reviewer reads them in.
  const checks = [...ev.checks].sort((a, b) => Number(!p.requires.includes(a.key)) - Number(!p.requires.includes(b.key)));

  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/dashboard"
      band={
        <>
          <Link href="/dashboard#programmes" className={btn.quiet}>
            <Back width={18} height={18} />
            {t("back")}
          </Link>
          <div className="mt-2 flex items-start gap-4 sm:items-center">
            <Crest id={p.campus} size={56} />
            <div className="min-w-0">
              <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{p.title[lang]}</h1>
              <CampusLine p={p} lang={lang} />
            </div>
          </div>
          <Link href={`/institutions/${p.providerId}`} className="group mt-4 inline-flex min-h-11 items-center gap-3 rounded-xl pr-2 text-muted hover:text-ink">
            {p.providerId !== p.campus && <Crest id={p.providerId} size={32} />}
            <span className="underline decoration-line-strong underline-offset-4 group-hover:decoration-ink">{t("applyBy", { provider })} · {t("demo")}</span>
          </Link>
          <dl className="mt-5 flex flex-wrap gap-x-12 gap-y-3 rounded-2xl bg-lagoon-tint p-5 sm:px-6">
            <div>
              <dt className="text-sm text-lagoon">{t("applyAward")}</dt>
              <dd className="font-semibold">{p.award[lang]}</dd>
            </div>
            <div>
              <dt className="text-sm text-lagoon">{t("closesLabel")}</dt>
              <dd className="tabular font-semibold">{formatDate(p.closes, lang)}</dd>
            </div>
            <div>
              <dt className="text-sm text-lagoon">{t("documents")}</dt>
              <dd className="font-semibold [&>p]:mt-0"><DocumentList p={p} t={t} /></dd>
            </div>
          </dl>
          <p className="mt-4 text-[15px] text-muted">{p.who[lang]}</p>
          {p.source === "CAMDX" && <p className="mt-2 text-sm text-lagoon">{t("serviceRef")} · {p.id} · EducationRecord</p>}
        </>
      }
    >
      <section aria-labelledby="evidence">
        <SectionHead id="evidence" title={t("applyEvidence")} body={t("applyEvidenceBody")} />
        <Ledger
          checks={checks}
          t={t}
          lang={lang}
          tags={(c) => (
            <span className={`rounded-md px-1.5 py-px text-xs font-semibold [:lang(km)_&]:text-[13px] ${p.requires.includes(c.key) ? "bg-ink/6 text-ink" : "bg-lagoon-tint text-lagoon"}`}>
              {p.requires.includes(c.key) ? t("applyRequired") : t("applyOptional")}
            </span>
          )}
        />
      </section>

      <section className="mt-10">
        {existing ? (
          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:flex-row sm:p-6 sm:items-center sm:justify-between">
            <p className="font-semibold">{t("applyAlready")}</p>
            <Link href={`/applications/${existing.id}`} className={btn.primary}>{t("applyOpen")}</Link>
          </div>
        ) : ok ? (
          <section aria-labelledby="apply-form">
            <SectionHead id="apply-form" title={t("applyFormTitle")} />
            <form action={submitApplication} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)]">
              <input type="hidden" name="serviceId" value={p.id} />
              <div className="flex items-start gap-3 bg-mint-tint px-5 py-4 sm:px-7 sm:py-5">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-mint-ink text-white">
                  <Check width={18} height={18} strokeWidth={2.25} />
                </span>
                <div className="pt-0.5">
                  <p className="font-semibold text-mint-ink">{t("applyReady")}</p>
                  <p className="mt-0.5 text-[15px] text-ink">{t(p.documents.length ? "applyReadyDocs" : "applyReadyNoDocs")}</p>
                </div>
              </div>

              <div className="space-y-7 p-5 sm:p-7">
                {p.documents.length > 0 && (
                  <fieldset id="documents" className="min-w-0">
                    <legend className="text-[17px] font-semibold">{t("documents")}</legend>
                    <p id="formats" className="mt-0.5 text-sm text-muted">{t("docFormats")}</p>
                    {err === "documents" && <p role="alert" className="mt-3 rounded-xl bg-coral-tint p-3 text-coral-ink">{t("docError")}</p>}
                    <div className="mt-4 space-y-3">
                      {p.documents.map(slot => (
                        <DocumentField key={slot} slot={slot} title={t(`doc_${slot}`)} hint={t(`hint_${slot}`)}
                          choose={t("chooseFile")} replace={t("changeFile")} error={t("docError")} />
                      ))}
                    </div>
                  </fieldset>
                )}

                <div>
                  <label htmlFor="motivation" className="block text-[17px] font-semibold">{t("applyMotivation")}</label>
                  <p id="motivation-hint" className="mt-0.5 text-sm text-muted">{t("applyMotivationHint")}</p>
                  <textarea
                    id="motivation"
                    name="motivation"
                    rows={4}
                    maxLength={1000}
                    aria-describedby="motivation-hint"
                    placeholder={t("applyMotivationPlaceholder")}
                    className="mt-3 block w-full resize-y rounded-xl border border-line bg-mist/50 px-3.5 py-3 text-[15px] transition-colors outline-none placeholder:text-muted hover:border-line-strong focus:border-lagoon focus:bg-white focus:ring-3 focus:ring-lagoon/15"
                  />
                </div>

                <label className="flex cursor-pointer gap-3 rounded-xl bg-lagoon-tint/50 p-4 text-[15px] transition-colors hover:bg-lagoon-tint has-[:checked]:bg-lagoon-tint">
                  <input type="checkbox" name="agree" required className="mt-1 size-5 shrink-0 accent-lagoon" />
                  <span>{t(p.documents.length ? "docConsent" : "applyConsent", { provider })}</span>
                </label>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted">{t("applyAfter")}</p>
                  <Submit pending={t("applySending")} className={`${btn.primary} w-full sm:w-auto sm:px-8`}>
                    {t("applySubmit")}
                    <Arrow width={18} height={18} />
                  </Submit>
                </div>
              </div>
            </form>
          </section>
        ) : (
          <div role="status" className="rounded-[var(--radius-card)] border border-amber/40 bg-amber-tint/60 p-5 sm:p-6">
            <h2 className="font-bold text-amber-ink">{t("applyBlocked")}</h2>
            <p className="mt-1 text-[15px] text-ink">
              {t("applyBlockedBody", { list: missing.map((k) => t(`check_${k}`)).join(lang === "km" ? " · " : ", ") })}
            </p>
            <Link href="/dashboard" className={`${btn.secondary} mt-4`}>{t("back")}</Link>
          </div>
        )}
      </section>
    </StudentShell>
  );
}
