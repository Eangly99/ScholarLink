import type { Metadata } from "next";
import { checkAgain, uploadPhoto, uploadProof } from "@/app/actions";
import { FileButton } from "@/components/file-button";
import { Camera, Check, Refresh } from "@/components/icons";
import { StudentShell } from "@/components/shell";
import { Submit } from "@/components/submit";
import { Avatar, btn, Ledger, SectionHead } from "@/components/ui";
import { loadEvidence } from "@/lib/camdx";
import { listUploads, photoUrl } from "@/lib/db";
import { formatDate, getT, type Lang, type T } from "@/lib/i18n";
import { requireStudent } from "@/lib/session";

export const metadata: Metadata = { title: "My profile" };

type S = Awaited<ReturnType<typeof requireStudent>>;
const NOTICES = ["done_photo", "done_proof", "done_checked", "err_photo", "err_proof"] as const;

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const s = await requireStudent();
  const { lang, t } = await getT();
  const q = await searchParams;
  const notice = NOTICES.find((k) => k === `done_${q.done}` || k === `err_${q.err}`);
  const photo = await photoUrl(s.sub);
  const [name, other] = lang === "km" ? [s.nameKm, s.name] : [s.name, s.nameKm];

  return (
    <StudentShell
      t={t}
      lang={lang}
      active="/profile"
      band={
        <div className="flex flex-col items-start gap-5 rounded-[22px] bg-lagoon-tint p-6 sm:flex-row sm:items-center sm:gap-7 sm:p-8">
          <Avatar photo={photo} name={s.name} size={104} />
          <div className="min-w-0">
            <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-4xl">{name}</h1>
            <p className="mt-1.5 text-[17px] text-lagoon" lang={lang === "km" ? "en" : "km"}>{other}</p>
            <form action={uploadPhoto} className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <FileButton
                label={photo ? t("photoChange") : t("photoAdd")}
                pending={t("photoSaving")}
                accept="image/png,image/jpeg,image/webp"
                className={btn.primary}
              />
              <span className="inline-flex items-center gap-1.5 text-sm text-lagoon">
                <Camera width={16} height={16} />
                {t("photoHint")}
              </span>
            </form>
          </div>
        </div>
      }
    >
      {notice && (
        <p
          role="status"
          className={`mb-8 flex items-start gap-3 rounded-2xl border px-5 py-4 text-[15px] font-medium ${notice.startsWith("err") ? "border-coral/30 bg-coral-tint text-coral-ink" : "border-mint/30 bg-mint-tint text-mint-ink"}`}
        >
          {!notice.startsWith("err") && <Check width={20} height={20} strokeWidth={2.25} className="mt-0.5 shrink-0" />}
          {t(notice)}
        </p>
      )}

      <section aria-labelledby="records">
        <SectionHead
          id="records"
          title={t("evidenceTitle")}
          body={t("recordsBody")}
          action={
            <form action={checkAgain}>
              <Submit pending={t("checking")} className={btn.secondary}>
                <Refresh width={18} height={18} />
                {t("checkAgain")}
              </Submit>
            </form>
          }
        />
        <Records s={s} t={t} lang={lang} />
      </section>
    </StudentShell>
  );
}

async function Records({ s, t, lang }: { s: S; t: T; lang: Lang }) {
  const ev = await loadEvidence(s.sub, s.consentId, s.sub, "STUDENT");
  const proofs = new Map((await listUploads(s.sub)).map((u) => [u.slot, u]));
  return (
    <Ledger
      checks={ev.checks}
      t={t}
      lang={lang}
      after={(c) => {
        if (c.state === "pass" || c.state === "demo") return null;
        const proof = proofs.get(c.key);
        return (
          <form action={uploadProof} className="mt-4 flex flex-col gap-3 rounded-xl border border-dashed border-line-strong bg-mist/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <input type="hidden" name="slot" value={c.key} />
            <p className="text-sm text-muted">
              {proof ? (
                <span className="inline-flex items-start gap-2 font-medium text-ink">
                  <Check width={16} height={16} strokeWidth={2.25} className="mt-1 shrink-0 text-mint-ink" />
                  {t("proofSent", { date: formatDate(proof.at, lang) })}
                </span>
              ) : (
                t("proofHint")
              )}
            </p>
            <FileButton
              label={proof ? t("replaceProof") : t("uploadProof")}
              pending={t("uploading")}
              accept="image/png,image/jpeg,image/webp,application/pdf"
              className={`${proof ? btn.secondary : btn.primary} shrink-0`}
            />
          </form>
        );
      }}
    />
  );
}
