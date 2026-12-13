import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { decide } from "@/app/actions";
import { Back } from "@/components/icons";
import { OfficerShell } from "@/components/shell";
import { Submit } from "@/components/submit";
import { Timeline } from "@/components/timeline";
import { SubmittedDocuments } from "@/components/documents";
import { Avatar, btn, Ledger, Pill, StatusPill } from "@/components/ui";
import { loadEvidence } from "@/lib/camdx";
import { getApplication, listUploads, markUnderReview, photoUrl, type Application } from "@/lib/db";
import { eligibleFor } from "@/lib/eligibility";
import { formatDate, getT, num, type Lang, type T } from "@/lib/i18n";
import { getProgramme, PROVIDERS } from "@/lib/programmes";
import { requireOfficer } from "@/lib/session";

export const metadata: Metadata = { title: "Review" };

export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  const s = await requireOfficer();
  const { id } = await params;
  const a0 = await getApplication(id);
  if (!a0 || a0.provider_id !== s.sub) notFound();
  await markUnderReview(id, s.sub); // opening it is what moves it to "under review" for the student
  const a = (await getApplication(id))!;
  const { lang, t } = await getT();
  const p = getProgramme(a.service_id);
  const open = a.status === "SUBMITTED" || a.status === "UNDER_REVIEW";
  const name = lang === "km" ? a.person_name_km : a.person_name;

  return (
    <OfficerShell t={t} lang={lang} s={s}>
      <Link href="/review" className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-muted hover:text-ink">
        <Back width={18} height={18} />
        {t("queueTitle")}
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar photo={await photoUrl(a.person_id, true)} name={a.person_name} size={64} />
          <div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{name}</h1>
          <p className="mt-1 text-muted">
            <span lang={lang === "km" ? "en" : "km"}>{lang === "km" ? a.person_name : a.person_name_km}</span> · {p?.title[lang]}
          </p>
          </div>
        </div>
        <StatusPill status={a.status} t={t} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="ev">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <h2 id="ev" className="text-lg font-bold tracking-[-0.01em]">{t("colEvidence")}</h2>
            </div>
            <LiveEvidence a={a} reviewer={s.sub} t={t} lang={lang} />
          </section>
          <SubmittedDocuments id={a.id} t={t} reviewer />
          <section aria-labelledby="mot" className="rounded-[var(--radius-card)] border border-line bg-white p-5">
            <h2 id="mot" className="text-sm font-semibold text-muted">{t("motivation")}</h2>
            <p className={`mt-1.5 max-w-[65ch] text-[15px] whitespace-pre-line ${a.motivation ? "" : "text-muted"}`}>{a.motivation || t("noMotivation")}</p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
          <section aria-labelledby="score" className="rounded-[var(--radius-card)] bg-lagoon-tint p-5">
            <h2 id="score" className="text-sm font-semibold text-lagoon">{t("scoreLabel")}</h2>
            <p className="tabular mt-1 text-4xl font-bold tracking-[-0.02em]">
              {num(a.score, lang)}<span className="text-lg font-semibold text-muted"> / {num(100, lang)}</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist" aria-hidden>
              <div className="h-full rounded-full bg-lagoon" style={{ width: `${a.score}%` }} />
            </div>
            <p className="mt-2 text-sm text-lagoon">{t("scoreHint")}</p>
            <div className="mt-4">
              <Pill ok={eligibleFor(a.checks, p?.requires ?? [], p?.minGrade)}>
                {eligibleFor(a.checks, p?.requires ?? [], p?.minGrade) ? t("requirementsMet") : t("notEligible")}
              </Pill>
            </div>
          </section>

          {open ? (
            <form action={decide} className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-card)]">
              <input type="hidden" name="id" value={a.id} />
              <h2 className="font-bold">{t("decideTitle")}</h2>
              <label htmlFor="note" className="mt-4 block text-sm font-semibold text-muted">{t("noteLabel")}</label>
              <textarea
                id="note"
                name="note"
                rows={3}
                maxLength={500}
                className="mt-1.5 block w-full resize-y rounded-xl border border-line bg-mist/50 px-3.5 py-3 text-[15px] outline-none hover:border-line-strong focus:border-lagoon focus:bg-white focus:ring-3 focus:ring-lagoon/15"
              />
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 [&>button]:px-3">
                <Submit name="decision" value="REJECTED" pending="…" className={btn.secondary}>{t("reject")}</Submit>
                <Submit name="decision" value="APPROVED" pending="…" className={btn.primary}>{t("approve")}</Submit>
              </div>
            </form>
          ) : (
            <section className="rounded-[var(--radius-card)] border border-line bg-white p-5">
              <p className="tabular text-sm text-muted">{a.decided_at && t("decidedBy", { date: formatDate(a.decided_at, lang) })}</p>
              {a.reviewer_note && <p className="mt-2 text-[15px] whitespace-pre-line">{a.reviewer_note}</p>}
            </section>
          )}

          <section className="rounded-[var(--radius-card)] border border-line bg-white p-5">
            <Timeline a={a} provider={PROVIDERS[a.provider_id]?.[lang] ?? ""} t={t} lang={lang} />
          </section>
        </aside>
      </div>
    </OfficerShell>
  );
}

/** Only recheck while the original grant is valid; retain the evidence submitted with the application. */
async function LiveEvidence({ a, reviewer, t, lang }: { a: Application; reviewer: string; t: T; lang: Lang }) {
  const ev = await loadEvidence(a.person_id, a.consent_id, reviewer, "OFFICER").catch(() => null);
  const req = getProgramme(a.service_id)?.requires ?? [];
  const checks = ev?.checks ?? a.checks; // fall back to the snapshot taken at submission if CamDX is down
  const proofs = new Set((await listUploads(a.person_id)).map((u) => u.slot));
  return (
    <>
    {!ev && <p role="status" className="mb-3 rounded-xl bg-amber-tint p-3 text-sm text-amber-ink">{t("submittedEvidence")}</p>}
    <Ledger
      checks={checks}
      t={t}
      lang={lang}
      tags={(c) =>
        req.includes(c.key) ? <span className="rounded-md bg-ink/6 px-1.5 py-px text-xs font-semibold text-ink [:lang(km)_&]:text-[13px]">{t("applyRequired")}</span> : null
      }
      after={(c) =>
        (c.state === "missing" || c.state === "fail") && proofs.has(c.key) ? (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-amber/30 bg-amber-tint/60 px-3.5 py-2.5 text-sm text-amber-ink">
            <span className="font-medium">{t("proofByStudent")}</span>
            <a href={`/files/${c.key}?person=${encodeURIComponent(a.person_id)}`} target="_blank" rel="noopener" className="font-semibold text-lagoon underline underline-offset-2 hover:text-lagoon-deep">
              {t("viewProof")}
            </a>
          </p>
        ) : null
      }
    />
    </>
  );
}
