---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app"]
---

# ScholarLink app surfaces (landing, sign-in, student, reviewer)

Scope: every route of the ScholarLink web app. Mode: Operate (student and reviewer screens). The landing page is Persuade, but it uses the same world.
Audience and job: students on phones compare nearby awards, use checked records and attach only programme-specific documents. Reviewers on laptops decide a queue, distinguishing CamDX evidence from student files.
Constraints: Khmer and English, phone first, WCAG AA, server-rendered, no third-party origins.
Direction: user-supplied travel UI references, confirmed for the whole app. Code-led, bilingual product preview.

## Direction contract

THESIS: Show a scholarship a student can qualify for, with the proof already checked.

OWN-WORLD: Instrument Sans and Kantumruy Pro, charcoal on a near-white ground in daylight. A pale lavender field, curved pen stroke, campus photography and dark rounded controls carry the student experience. Use colour with words for decisions.

STORY: Explore programmes and sign in. Consent makes records available; the student can trace lookups and reviewers can check the same evidence.

FIRST VIEWPORT: Slim navigation, oversized two-line headline with a lighter italic second line. A detailed student phone crosses from the white page into the lavender field beside the sign-in action. Mobile leads with the action. Inside, eligibility leads to programme details and a compact evidence ledger.

FORM: Reference-led phone preview and light working screens, retaining the evidence rows and reviewer table. seed: none (user-pinned direction)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
