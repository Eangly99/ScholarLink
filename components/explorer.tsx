"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { cities, discover, initialFilters, type Listing, type Point } from "@/lib/discovery";
import type { Lang } from "@/lib/i18n";
import type { discoveryLabels } from "./programmes";
import { Pin, Search, Sliders } from "./icons";

const Distance = createContext("");
export function CampusDistance() {
  const distance = useContext(Distance);
  return distance ? <span className="tabular whitespace-nowrap"> · {distance}</span> : null;
}

const field = "min-h-11 min-w-0 rounded-full border border-line bg-white px-4 text-sm font-medium hover:border-line-strong cursor-pointer";

export function Explorer({ items, lang, labels, student }: {
  items: (Listing & { content: ReactNode })[];
  lang: Lang;
  labels: ReturnType<typeof discoveryLabels>;
  student: boolean;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [expanded, setExpanded] = useState(false);
  const [city, setCity] = useState(0);
  const [location, setLocation] = useState<Point | null>(null);
  const [gps, setGps] = useState<"idle" | "loading" | "error">("idle");
  const results = discover(items, location ?? cities[city].point, filters);
  const count = [filters.kind, filters.radius, filters.eligible, filters.paperless].filter(Boolean).length;
  // Node's ICU ignores "-u-nu-khmr" while browsers honour it (hydration mismatch), so swap digits by hand like kmDigits in lib/i18n.ts.
  const en = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
  const number = { format: (n: number) => lang === "km" ? en.format(n).replace(/\d/g, (d) => "០១២៣៤៥៦៧៨៩"[+d]) : en.format(n) };
  const update = (patch: Partial<typeof initialFilters>) => setFilters(current => ({ ...current, ...patch }));

  function chooseOrigin(value: string) {
    if (value !== "gps") {
      setLocation(null);
      setCity(Number(value));
      setGps("idle");
      return;
    }
    if (!navigator.geolocation) return setGps("error");
    setGps("loading");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setLocation([coords.latitude, coords.longitude]);
      setGps("idle");
    }, () => setGps("error"), { timeout: 10000, maximumAge: 60000 });
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2.5">
        <label className="flex min-h-12 min-w-0 flex-[1_1_19rem] items-center gap-3 rounded-full border border-line bg-white px-5 focus-within:border-lagoon focus-within:ring-2 focus-within:ring-lagoon/15">
          <Search className="shrink-0 text-muted" />
          <input type="search" aria-label={labels.search} placeholder={labels.placeholder} value={filters.query}
            onChange={e => update({ query: e.target.value })} className="min-w-0 flex-1 py-2 outline-none placeholder:text-muted" />
        </label>
        <button type="button" aria-expanded={expanded} aria-controls="programme-filters" onClick={() => setExpanded(!expanded)}
          className={`${field} inline-flex items-center justify-center gap-2 max-sm:grow aria-expanded:border-ink aria-expanded:bg-ink aria-expanded:text-white`}>
          <Sliders width={18} />{labels.filters}{count > 0 && ` (${number.format(count)})`}
        </button>
        <select className={`${field} catalogue-select max-sm:grow`} aria-label={labels.sort} value={filters.sort} onChange={e => update({ sort: e.target.value })}>
          <option value="default">{student ? labels.recommended : labels.featured}</option>
          <option value="nearest">{labels.nearest}</option>
          <option value="soonest">{labels.soonest}</option>
        </select>
      </div>
      <div id="programme-filters" hidden={!expanded} className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-2 rounded-2xl bg-lagoon-tint/60 p-4 text-sm font-medium">
        <label className="grid min-w-0 flex-[1_1_8rem] gap-1.5">{labels.filterKind}
          <select className={`${field} catalogue-select`} value={filters.kind} onChange={e => update({ kind: e.target.value })}>
            <option value="">{labels.all}</option>
            <option value="PUBLIC">{labels.public}</option>
            <option value="PRIVATE">{labels.private}</option>
          </select>
        </label>
        <label className="grid min-w-0 flex-[1_1_10rem] gap-1.5">{labels.radius}
          <select className={`${field} catalogue-select`} value={filters.radius} onChange={e => update({ radius: Number(e.target.value) })}>
            <option value={0}>{labels.anyDistance}</option>
            {labels.ranges.map(({ km, label }) => <option key={km} value={km}>{label}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-x-4 max-sm:w-full">
          {student && <label className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="checkbox" className="size-4 accent-ink" checked={filters.eligible} onChange={e => update({ eligible: e.target.checked })} />
            {labels.eligible}
          </label>}
          <label className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="checkbox" className="size-4 accent-ink" checked={filters.paperless} onChange={e => update({ paperless: e.target.checked })} />
            {labels.paperless}
          </label>
        </div>
      </div>
      <div className="my-3 flex flex-wrap items-center gap-x-4 text-sm text-muted">
        <label className="inline-flex min-h-11 flex-wrap items-center gap-x-1.5">
          <Pin width={16} />{labels.origin}
          <select className="min-h-11 cursor-pointer font-semibold text-ink" disabled={gps === "loading"}
            value={gps === "loading" || location ? "gps" : city} onChange={e => chooseOrigin(e.target.value)}>
            <option value="gps">{gps === "loading" ? labels.locating : labels.locate}</option>
            {cities.map((c, i) => <option key={c.en} value={i}>{c[lang]}</option>)}
          </select>
        </label>
        <span className="text-[13px]">{labels.distanceNote}</span>
        <span role="status" className="ml-auto tabular">{labels.results.replace("{n}", number.format(results.length)).replace("{total}", number.format(items.length))}</span>
        {(count > 0 || filters.query || filters.sort !== "default") &&
          <button type="button" onClick={() => setFilters(initialFilters)} className="min-h-11 font-medium text-lagoon underline">{labels.reset}</button>}
      </div>
      {gps === "error" && <p role="alert" className="mb-4 text-sm text-amber-ink">{labels.locationError}</p>}
      {results.length ? (
        <ul className={student ? "grid gap-5 md:grid-cols-2" : "divide-y divide-line border-y border-line"}>
          {results.map(({ item, distance }) => (
            <Distance.Provider key={item.id} value={`${number.format(distance)} ${labels.km}`}>
              {item.content}
            </Distance.Provider>
          ))}
        </ul>
      ) : <p className="rounded-2xl bg-lagoon-tint px-5 py-8 text-center">{labels.noResults}</p>}
    </div>
  );
}
