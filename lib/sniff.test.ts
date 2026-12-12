import { test } from "node:test";
import assert from "node:assert/strict";
import { sniff } from "./sniff.ts";

const b = (...v: number[]) => new Uint8Array(v);

test("sniff recognises the four allowed types by their bytes", () => {
  assert.equal(sniff(b(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0)), "image/png");
  assert.equal(sniff(b(0xff, 0xd8, 0xff, 0xe0)), "image/jpeg");
  assert.equal(sniff(b(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50)), "image/webp");
  assert.equal(sniff(new TextEncoder().encode("%PDF-1.7")), "application/pdf");
});

test("sniff rejects HTML, SVG and a renamed script", () => {
  assert.equal(sniff(new TextEncoder().encode("<!doctype html><script>")), null);
  assert.equal(sniff(new TextEncoder().encode("<svg onload=alert(1)>")), null);
  assert.equal(sniff(b()), null);
  assert.equal(sniff(b(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x41, 0x56, 0x49, 0x20)), null); // RIFF but AVI
});
