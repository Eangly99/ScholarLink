export type Point = [latitude: number, longitude: number];

export const cities: { en: string; km: string; point: Point }[] = [
  { en: "Phnom Penh", km: "ភ្នំពេញ", point: [11.5564, 104.9282] },
  { en: "Battambang", km: "បាត់ដំបង", point: [13.0955, 103.1829] },
  { en: "Siem Reap", km: "សៀមរាប", point: [13.3633, 103.8564] },
  { en: "Svay Rieng", km: "ស្វាយរៀង", point: [11.0795, 105.7983] },
  { en: "Kampong Cham", km: "កំពង់ចាម", point: [11.9934, 105.4635] },
  { en: "Kampot", km: "កំពត", point: [10.61, 104.181] },
  { en: "Sihanoukville", km: "ក្រុងព្រះសីហនុ", point: [10.625, 103.523] },
];

export function distanceKm([lat, lon]: Point, [toLat, toLon]: Point) {
  const rad = Math.PI / 180;
  const a = Math.sin((toLat - lat) * rad / 2) ** 2
    + Math.cos(lat * rad) * Math.cos(toLat * rad) * Math.sin((toLon - lon) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(a, 1)));
}

export const initialFilters = { query: "", kind: "", radius: 0, eligible: false, paperless: false, sort: "default" };
export type Listing = {
  id: string; keywords: string; kind: string; point: Point; closes: string; eligible: boolean; paperless: boolean;
};

const normalize = (text: string) => text.normalize().toLowerCase().replace(/[\u200b\u200c\u200d]/g, "");

export function discover<T extends Listing>(items: T[], from: Point, filters: typeof initialFilters) {
  const terms = normalize(filters.query).trim().split(/\s+/);
  return items.map(item => ({ item, distance: distanceKm(from, item.point) }))
    .filter(({ item, distance }) =>
      (!filters.kind || item.kind === filters.kind) &&
      (!filters.eligible || item.eligible) &&
      (!filters.paperless || item.paperless) &&
      (!filters.radius || distance <= filters.radius) &&
      terms.every(term => normalize(item.keywords).includes(term)))
    .sort((a, b) => {
      if (filters.sort === "nearest") return a.distance - b.distance;
      if (filters.sort === "soonest") return a.item.closes.localeCompare(b.item.closes);
      return Number(b.item.eligible) - Number(a.item.eligible);
    });
}
