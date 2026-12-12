import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { declineConsent, grantConsent } from "@/app/actions";
import { Cap, Home, Id, List, Shield } from "@/components/icons";
import { LangToggle } from "@/components/shell";
import { btn, Logo } from "@/components/ui";
import { getT } from "@/lib/i18n";
import { getSession } from "@/lib/session";
import { PROGRAMMES } from "@/lib/programmes";

export const metadata: Metadata = { title: "Consent" };

export default async function ConsentPage({ searchParams }: PageProps<"/auth/consent">) {
  const s = await getSession();
  if (!s) redirect("/auth/camdigikey");
  if (s.role === "OFFICER") redirect("/review");
  const { programme } = await searchParams;
  const choice = PROGRAMMES.find(p => p.id === programme);
  if (s.consentId) redirect(choice ? `/apply/${choice.id}` : "/dashboard");
  const { lang, t } = await getT();
  const fields = [
    { Icon: Id, text: t("consentF1") },
    { Icon: Cap, text: t("consentF2") },
    { Icon: Home, text: t("consentF3") },
    { Icon: List, text: t("consentHistory") },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Logo />
        <LangToggle lang={lang} t={t} />
      </div>
      <main id="main" className="mx-auto grid w-full max-w-5xl items-start gap-6 px-4 pt-4 pb-12 sm:px-6 md:grid-cols-[2fr_3fr] md:gap-10 md:pt-10 lg:gap-16">
        <div>
          <Shield width={36} height={36} className="mb-4" />
          <h1 className="text-3xl leading-tight font-semibold tracking-[-0.035em] lg:text-[40px]">{t("consentTitle")}</h1>
          <p className="mt-3 text-muted sm:text-lg">{t("consentLead")}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-7">

          <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-xl bg-lagoon-tint p-4 text-sm">
            <div>
              <dt className="text-lagoon">{t("consentPurpose")}</dt>
              <dd className="mt-0.5 font-semibold">{choice ? `${choice.campus} · ${choice.title[lang]}` : t("consentPurposeValue")}</dd>
            </div>
            <div>
              <dt className="text-lagoon">{t("consentExpires")}</dt>
              <dd className="tabular mt-0.5 font-semibold">{new Intl.DateTimeFormat(lang === "km" ? "km-KH" : "en-GB", {
                timeZone: "Asia/Phnom_Penh", dateStyle: "medium", timeStyle: "short",
              }).format(s.exp * 1000)} (UTC+7)</dd>
            </div>
          </dl>

          <h2 className="mt-6 text-lg font-semibold">{t("consentFields")}</h2>
          <ul className="mt-1 divide-y divide-line">
            {fields.map(({ Icon, text }) => (
              <li key={text} className="flex gap-3 py-3 text-[15px]">
                <Icon className="mt-0.5 shrink-0 text-lagoon" />
                {text}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <form action={declineConsent}>
              <button className={`${btn.secondary} w-full sm:w-auto`}>{t("consentDecline")}</button>
            </form>
            <form action={grantConsent}>
              {choice && <input type="hidden" name="programme" value={choice.id} />}
              <button className={`${btn.primary} w-full sm:w-auto sm:px-8`}>{t("consentAllow")}</button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
