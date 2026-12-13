import type { Application } from "@/lib/db";
import { formatDate, type Lang, type T } from "@/lib/i18n";
import { Check, Clock, Cross } from "./icons";

/** Submitted → opened by a reviewer → decision, with dates where they exist. */
export function Timeline({ a, provider, t, lang }: { a: Application; provider: string; t: T; lang: Lang }) {
  const decided = a.status === "APPROVED" || a.status === "REJECTED";
  const steps = [
    { label: t("stepSent", { provider }), at: a.created_at, done: true, tone: "done" },
    { label: t("stepReview"), at: a.reviewed_at, done: !!a.reviewed_at, tone: "done" },
    {
      label: decided ? t(`status_${a.status}`) : t("stepDecision"),
      at: a.decided_at,
      done: decided,
      tone: a.status === "REJECTED" ? "rejected" : "done",
    },
  ];
  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const Icon = !s.done ? Clock : s.tone === "rejected" ? Cross : Check;
        const dot = !s.done ? "border-2 border-line bg-white text-muted" : s.tone === "rejected" ? "bg-coral text-white" : "bg-mint-ink text-white";
        return (
          <li key={`${i}-${s.done}-${s.tone}`} className="animate-arrive relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && (
              <span aria-hidden className={`absolute top-9 bottom-0 left-[17px] w-0.5 transition-colors duration-500 ${steps[i + 1].done ? "bg-mint" : "bg-line"}`} />
            )}
            <span className={`relative grid size-9 shrink-0 place-items-center rounded-full ${dot}`}>
              <Icon width={17} height={17} strokeWidth={2.25} />
            </span>
            <div className="pt-1.5">
              <p className={`font-semibold ${s.done ? "text-ink" : "text-muted"}`}>{s.label}</p>
              <p className="tabular text-sm text-muted">{s.at ? formatDate(s.at, lang) : t("stepWaiting")}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
