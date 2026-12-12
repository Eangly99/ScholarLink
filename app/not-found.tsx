import Link from "next/link";
import { btn, Logo } from "@/components/ui";
import { getT } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <main id="main" className="mx-auto flex min-h-[80dvh] max-w-lg flex-col justify-center px-6 py-16">
      <Logo />
      <h1 className="mt-10 text-2xl font-bold tracking-[-0.015em]">{t("notFoundTitle")}</h1>
      <p className="mt-2 text-[15px] text-muted">{t("notFoundBody")}</p>
      <Link href="/" className={`${btn.primary} mt-8 w-fit`}>{t("home")}</Link>
    </main>
  );
}
