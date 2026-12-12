import { test } from "node:test";
import assert from "node:assert/strict";
import { sign, verify, type Session } from "./token.ts";

const KEY = "k".repeat(32);
const NOW = 1_800_000_000_000;
const s: Session = { sub: "PERSON-1", name: "SOK Dara", nameKm: "សុខ ដារា", role: "STUDENT", consentId: "CONSENT-1", exp: NOW / 1000 + 60 };

test("round-trips a valid session", () => {
  assert.deepEqual(verify(sign(s, KEY), KEY, NOW), s);
});

test("rejects a tampered payload (role escalation)", () => {
  const [, mac] = sign(s, KEY).split(".");
  const forged = Buffer.from(JSON.stringify({ ...s, role: "OFFICER" })).toString("base64url");
  assert.equal(verify(`${forged}.${mac}`, KEY, NOW), null);
});

test("rejects the wrong key, expiry, and malformed tokens", () => {
  assert.equal(verify(sign(s, KEY), "x".repeat(32), NOW), null);
  assert.equal(verify(sign(s, KEY), KEY, NOW + 61_000), null);
  for (const bad of [undefined, "", "abc", "a.b", "a.b.c", sign(s, KEY) + ".x"]) assert.equal(verify(bad, KEY, NOW), null);
});
