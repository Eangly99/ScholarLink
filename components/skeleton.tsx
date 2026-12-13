import { ViewTransition } from "react";
import { getT } from "@/lib/i18n";

/** Shown at once while a page waits on the database or CamDX, so a tap never looks ignored. */
export async function PageSkeleton() {
  const { t } = await getT();
  return (
    <ViewTransition exit="slide-down" default="none">
      <div role="status" aria-busy="true" className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
        <span className="sr-only">{t("loading")}</span>
        <div aria-hidden className="flex min-h-11 items-center gap-2">
          <div className="skeleton size-8 rounded-full" />
          <div className="skeleton h-6 w-32 rounded-lg" />
        </div>
        <div aria-hidden className="mt-8 space-y-4 sm:mt-10">
          <div className="skeleton h-9 w-2/3 max-w-md rounded-xl" />
          <div className="skeleton h-5 w-1/2 max-w-sm rounded-lg" />
          <div className="skeleton h-32 rounded-[var(--radius-card)]" />
          <div className="skeleton h-32 rounded-[var(--radius-card)]" />
          <div className="skeleton h-32 rounded-[var(--radius-card)]" />
        </div>
      </div>
    </ViewTransition>
  );
}
