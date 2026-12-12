# CamDX Hackathon 2026: ScholarLink submission pack

Final submission: Sunday 13 December 2026, 11:45–12:00. Pitching starts 13:00. Each slot is 5 min pitch and demo, then 2 min Q&A.

## Checklist against the four required items

| Required | Where | State |
|---|---|---|
| 01 Working prototype or reproducible demo | `npm run dev`, walkthrough below. Every lookup is a live CamDX sandbox call, so it needs internet access | Ready |
| 02 Short deck (problem, users, solution, impact, demo results) | [ScholarLink pitch deck](https://claude.ai/artifact/Tqignr4HkXoNtf6wSRFaoy), 11 slides with speaker notes. Download as PPTX or PDF from the deck page | Ready: fill in the team name on the cover |
| 03 Architecture or data-flow diagram | [`docs/ARCHITECTURE.md`](ARCHITECTURE.md). Paste the diagram into the deck | Ready |
| 04 Repository with run instructions, dataset references, AI declaration | `README.md` + this file. **Nothing is committed to git yet** | Commit before submitting |

## Where each scoring factor shows up

| Factor (weight) | What to show or say | In the app |
|---|---|---|
| Problem understanding (8%) | Students re-submit paper copies of BacII certificates, ID and IDPoor cards for every scholarship. Reviewers check them by hand. | Landing page |
| Public impact (8%) | Poorest students face the most paperwork. Here an IDPoor student applies with zero uploads. | SENG Samnang flow |
| Meaningful data use (10%) | Four record owners answer one question: "does this student qualify?". Grade, enrollment and household support are all needed. | Dashboard checks, programme cards |
| Interoperability and DPI (10%) | CamDigiKey (ID) + consent + CamDX (data exchange) = the three DPI layers. OpenAPI field names and record IDs are kept as-is. | Dashboard "How your records were checked", reviewer detail |
| Privacy and security (7%) | Consent with purpose and expiry. Every lookup, including the reviewer's, appears in the student's Data log. | Consent screen, `/activity` |
| Innovation (7%) | "Nothing to upload" filter: the student sees which scholarships ministry records alone can satisfy. | Explore, "No uploads" filter |
| Design and UX (7%) | Phone-first, Khmer/English toggle, status always shown with an icon and text, never colour alone. | Language switch, mobile view |
| Technical implementation (13%) | Live sandbox calls only, signed sessions, 22 passing tests, byte-level upload checks. | `npm test`, `lib/camdx.ts` |
| Feasibility (8%) | Uses only APIs that already exist in the sandbox. The only mocked piece is CamDigiKey sign-in. | ARCHITECTURE.md "Integration points" |
| Scalability (7%) | Stateless server, the CamDX token stays server-side, responses cached per person, SQLite swaps for Postgres. | ARCHITECTURE.md "Moving from demo to pilot" |
| Demo clarity (10%) | Follow the script below. Rehearse it twice against the clock. | |
| Q&A (5%) | See answers below. | |

## 5-minute demo script

Reset demo data first (see "Before the pitch").

1. **0:00 Problem (30 s).** One sentence on paper applications, one on who they hurt most.
2. **0:30 Explore (45 s).** Landing → Explore. Set Battambang, Nearest first: the two NUBB awards come first. Then **No uploads**: "This one needs nothing but your ministry records."
3. **1:15 Sign in and consent (45 s).** Sign in as **SENG Samnang** (IDPoor). Point at the purpose, expiry and the four record owners on the consent screen. Allow.
4. **2:00 Dashboard (45 s).** Each check names its record owner (MOEYS for enrollment, MOP for IDPoor). Apply to *Scholarship for Students from Poor Households*. No uploads.
5. **2:45 Reviewer (60 s).** Sign out → **Ministry of Education, Youth and Sport**. Open the application: verified facts with record IDs, advisory score, "the reviewer decides". Approve with a note.
6. **3:45 Transparency (30 s).** Back as the student: status is Approved. Open **Data log** and show the reviewer's lookup.
7. **4:15 Close (45 s).** Architecture slide: CamDigiKey + consent + CamDX. What a pilot needs: real CamDigiKey OIDC and one MOEYS programme.

Backup if time allows: **NOU Vanna** (did not pass BacII) shows that the merit programme is blocked but the skills programme stays open. Missing data gets a next step, not a dead end.

## Likely questions

- **What's real and what's mocked?** CamDX calls and data are real (sandbox). CamDigiKey sign-in is a mock in the documented AuthAssertion shape. Awards at universities are fictional.
- **What if CamDX is down?** The page says the records service didn’t answer and offers Try again. We never show stale or copied data as if it were live, and the failed call still appears in the Data log.
- **Why should a reviewer trust it?** Every fact links to the owner's record ID. The score only advises. The reviewer decides.
- **What do you store?** Check results, record IDs and the score, plus files the student chose to attach. Not copies of ministry records.
- **How does it scale?** Server-side token, per-person caching, stateless pages. Swap SQLite for Postgres.
- **Who pays and who runs it?** MOEYS could host it as the scholarship front door. Universities join as reviewers.
- **Why not just a form?** Students re-type facts the government already holds. Here they upload only what no ministry holds, such as a recommendation letter.

## Before the pitch

1. Stop the dev server, delete `data/scholarlink.db*` (local demo data only, recreated on start) so the Data log is clean, then start again.
2. Check `.env.local` has a working `CAMDX_TOKEN` and the laptop is online (venue Wi-Fi plus a phone hotspot as backup). Every lookup is a live CamDX call.
3. Run `npm test` and `npx tsc --noEmit`.
4. Sign in once as each demo account to warm the cache.
5. Have a phone-width browser window ready (DevTools device mode or a real phone on the same Wi-Fi).

## Dataset and resource references

- CamDX Hackathon sandbox API: https://sbh-api.tsc.gov.kh (OpenAPI: https://sbh-api.tsc.gov.kh/openapi.json)
- CamDX sandbox wiki: https://sbh-wiki.tsc.gov.kh/
- CamDX Hackathon dataset v1.0 (JSON): https://sbh-wiki.tsc.gov.kh/datasets/camdx-dataset-v1.0-json.zip, SHA-256 `ec7d5b998ff55223e9a2eabb03072d07f843b6e71068167f0f46aa14bcb67808`, frozen 2026-12-02
- Campus locations: see links in `README.md` under Notes
- Photos in `public/*.webp`: **add their source and licence here**

## Declaration of AI-generated and pre-existing components

> Confirm and edit before submitting. This is a starting point, not a statement of fact by the team.

- **AI-generated code**: significant parts of the source, tests and documentation were written with AI coding assistants (Claude Code and OpenCode), directed and reviewed by the team.
- **Pre-existing components**: Next.js 16, React 19, Tailwind CSS 4 (open source, see `package.json`). Node's built-in `node:sqlite`.
- **Pre-existing data**: CamDX Hackathon sandbox API and dataset v1.0 (fictional records).
- **Team-designed**: problem framing, user journeys, eligibility rules, programme catalogue, demo scenarios.
- **Images**: _state whether `public/*.webp` and the logo were generated, licensed or original._
