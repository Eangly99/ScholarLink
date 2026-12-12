import { test } from "node:test";
import assert from "node:assert/strict";
import { discover, distanceKm, initialFilters, type Listing, type Point } from "./discovery.ts";

const pp: Point = [11.5564, 104.9282];
const items: Listing[] = [
  { id: "ITC", point: [11.5706, 104.8981], keywords: "ITC Phnom Penh ភ្នំពេញ engineering", kind: "PUBLIC", eligible: true, paperless: false, closes: "2027-02-15" },
  { id: "NUBB", point: [13.0863, 103.2197], keywords: "NUBB Battambang បាត់ដំបង", kind: "PUBLIC", eligible: false, paperless: true, closes: "2027-01-15" },
];

test("radius and nearest use the selected origin, independently of closing date", () => {
  assert.equal(distanceKm(pp, pp), 0);
  assert.equal(distanceKm(pp, items[0].point).toFixed(1), "3.6");
  assert.deepEqual(discover(items, pp, { ...initialFilters, radius: 5 }).map(x => x.item.id), ["ITC"]);
  assert.equal(discover(items, items[1].point, { ...initialFilters, sort: "nearest" })[0].item.id, "NUBB");
  assert.equal(discover(items, pp, { ...initialFilters, sort: "soonest" })[0].item.id, "NUBB");
});

test("bilingual search and filters are intersected", () => {
  assert.equal(discover(items, pp, { ...initialFilters, query: "ភ្នំ\u200bពេញ itc", eligible: true }).length, 1);
  assert.equal(discover(items, pp, { ...initialFilters, query: "itc", paperless: true }).length, 0);
  assert.equal(discover(items, pp, { ...initialFilters, kind: "PRIVATE" }).length, 0);
});
