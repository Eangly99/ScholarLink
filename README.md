# ScholarLink

Scholarship applications checked through CamDX, not on paper. Built for the CamDX Hackathon 2026.

A student signs in with CamDigiKey and grants consent. ScholarLink then pulls their evidence from the record owners through the CamDX sandbox: MOI identity, MOEYS BacII and enrollment, and MOP/MOSVY IDPoor or Family Package. Students only attach extra documents when a programme asks for them. Reviewers see those files separately from the verified records.

## Run it

Needs Node 22 or newer. Data lives in [Netlify Database](https://docs.netlify.com/build/data-and-storage/netlify-database/) (Postgres); the schema is in `netlify/database/migrations/`.

```powershell
copy .env.example .env.local   # then fill in CAMDX_TOKEN and SESSION_SECRET (required)
npm install
npx netlify-cli link           # once: pick the ScholarLink site
npx netlify-cli database migrations apply
npx netlify-cli dev            # http://localhost:8888, starts a local database
npm test                       # sandbox joins, eligibility, files, search and session tests
```

A CamDX team token is required: every record lookup is a live sandbox call, and without a token the record pages show an error.

Generate a session secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## How CamDX processing works

The [hackathon](https://hackathon.camdx.gov.kh/) provides a [read-only API](https://sbh-api.tsc.gov.kh/docs) and a [synthetic dataset](https://sbh-wiki.tsc.gov.kh/datasets/). The prototype follows the [CamDigiKey flow](https://sbh-wiki.tsc.gov.kh/examples/). No production identity, ministry submission or scholarship award is involved.

1. **Sign in.** The account picker shows five fictional `PersonName` profiles. Choosing one creates a signed local session. No ministry lookup is needed to show the picker.
2. **Consent.** Allow creates a local consent ID bound to the selected person and the session's expiry. Declining returns home. Old sessions without a saved grant need to consent again.
3. **Exchange.** The server looks up the person and follows `education-records`, `identity-verifications`, `households` and `coverages` under `/moi/open-api/v1/people/{id}`. It follows active household membership to household coverage. Expand **How your records were checked** to inspect owners and evidence IDs.
4. **Match.** An MOI verification, BacII grade, current enrollment and active IDPoor or Family Package support contribute to the advisory score. The reference date is the dataset's release date. A simulated login may satisfy a demo sign-in requirement but earns no verification points. Revoked identity blocks the application.
5. **Apply.** Two local award examples require matching MOEYS scholarship definitions and education evidence. Six additional university offers are local examples. The server checks eligibility and files again and saves the submission, evidence and required documents together in one Postgres transaction.
6. **Review.** The provider's queue receives the application. Opening it marks it under review. Rechecks require the original grant; the reviewer sees a labelled saved copy of the results when a refresh is unavailable. The local decision and note appear in the student's timeline.
7. **Trace.** **Applications** separates local submissions from historical sandbox records joined to the four MOEYS scholarship definitions. **Data log → View requests** shows access purpose, actor, consent reference, request paths and result codes. API responses may be cached for an hour; **My profile → Check again** invalidates the student's cached records.

### Live CamDX API

- Every record lookup goes to the live CamDX sandbox API. There is no offline fallback: if CamDX doesn't answer, the page says so and offers **Try again**. Failed requests stay in the Data log.
- Set `CAMDX_TOKEN` to the team token in `.env.local`. The wiki's example token is restricted to its published requests. Never put a token in a browser variable or commit it.
- `lib/sandbox.ts` holds the sign-in accounts and, for the tests only, the fields for five examples from the official [v1.0 JSON archive](https://sbh-wiki.tsc.gov.kh/datasets/camdx-dataset-v1.0-json.zip), schema 0.2, 2 December 2026. The SHA-256 is recorded there. Record IDs use the API format without `DEMO-`.

## Hackathon walkthrough

1. Start at **Explore scholarships**. Choose Battambang as the starting city, select **Nearest first** and **Within 10 km**. The two NUBB awards come first. Select **No uploads** to see which one can use ministry records alone.
2. Clear filters and search `ITC`. Open **Engineering Scholars**, sign in as **SENG Vanna** and grant consent. ScholarLink returns to that scholarship. Show the BacII check and the one item CamDX cannot supply: a recommendation letter.
3. Attach a sample file, consent to sharing it and send. Sign out and select the **Institute of Technology of Cambodia** reviewer. Open the application, download the letter and make a decision.
4. Return as the student. Open Applications for the decision and Data log for the reviewer's access to the document.

Use sample files only: accounts and sign-in are simulated. Each student can submit once per scholarship. On repeat runs, an existing submission opens instead of creating a duplicate.

### Paperless demo

1. Choose **NOU Bunthoeun** (`PERSON-0137`) and **Allow**. Expand the dashboard's record summary.
2. Point out `EDUCATION-RECORD-0125` (MOEYS) and `COVERAGE-0141` (MOP). A missing BacII result blocks merit awards but does not block this need-based one.
3. Apply to *Scholarship for Students from Poor Households*. Sign in as **Ministry of Education, Youth and Sport** to review it.
4. Return to **Applications** and **Data log**. If the application is already approved, use the reviewer's **Decided** tab, or pick **SENG Samnang** or **PICH Samnang** for another need-based example.

The other demo students show the remaining outcomes: SENG Vanna passed BacII (merit scholarship), and NOU Vanna did not pass (merit programme blocked, skills programme still open).

## How it fits together

| Piece | File |
|---|---|
| CamDX client (the only code that holds the token; every call is written to the audit log) | `lib/camdx.ts` |
| Demo accounts and test fixtures from the official dataset | `lib/sandbox.ts` |
| Eligibility rules (pure, tested) | `lib/eligibility.ts` |
| Programmes, providers, demo accounts | `lib/programmes.ts` |
| Local bilingual search, ranking, straight-line distance | `components/explorer.tsx`, `lib/discovery.ts` |
| Application attachment validation and access | `lib/documents.ts`, `app/files/application/[id]/[slot]/route.ts` |
| Signed session cookie (HMAC-SHA256) | `lib/token.ts`, `lib/session.ts` |
| Applications, uploads and audit log (Netlify Database) | `lib/db.ts` |
| Server actions (sign-in, consent, apply, decide) | `app/actions.ts` |
| Route guard (fast path; pages re-check) | `proxy.ts` |
| Khmer / English copy | `lib/i18n.ts` |

## Notes

- The campus names are real. All awards, requirements, deadlines and pairings with ministry programmes are demo examples, not university offers or partnerships. Prior sandbox institutions remain accessible for historical applications.
- Distances use the Haversine formula from a selected city centre (initially Phnom Penh) or an explicitly requested browser location. Coordinates stay in browser memory. Estimates are not road distances.
- Approximate campus references: [RUPP](https://www.wikidata.org/wiki/Q1709572), [ITC](https://en.wikipedia.org/wiki/Institute_of_Technology_of_Cambodia), [AUPP](https://exa.ai/library/place/3hf57zp8bhn), [Paragon](https://exa.ai/library/place/v7yjx0sxkmj), [NUBB](https://exa.ai/library/place/78rh7p095bv), [SRU](https://exa.ai/library/place/p14tpgnd6h0).
- The CamDigiKey screen is a mock. A real OIDC callback would replace `signInStudent` / `signInOfficer` in `app/actions.ts`.
- The CSP allows inline scripts, which Next.js needs for hydration. Move to nonces before production.

## Institution logos
`public/logos/` contains local WebP copies of the six university marks. The campus ID identifies the university even when MOEYS reviews the application. The logos identify campuses only; the scholarship offers are fictional.

| Campus | Image source |
|---|---|
| RUPP | [Royal University of Phnom Penh](https://www.rupp.edu.kh/logo.png) |
| ITC | [Institute of Technology of Cambodia](https://itc.edu.kh/wp-content/uploads/2026/11/logoitc.png) |
| AUPP | [American University of Phnom Penh seal, via Wikipedia](https://en.wikipedia.org/wiki/File:AUPP_Logo.png) |
| NUBB | [National University of Battambang emblem, via XuanXiao](https://img.xuanxiao.org/images/institutions/42701/icon.webp) |
| PIU | [Paragon International University](https://www.paragoniu.edu.kh/wp-content/uploads/2020/04/cropped-favicon-white-round-192x192.png) |
| SRU | [Svay Rieng University](https://sru.edu.kh/apple-touch-icon.png) |

For new institutions, use `public/logos/<provider id>.(svg|png|webp|jpg)` with the ID from `lib/programmes.ts`. Missing assets fall back to initials.

## Profile photos and proof uploads
Students add a photo and, for a record the ministries don't have, upload proof (photo or PDF) from **My profile** (avatar menu, top right). Files are checked by their bytes (PNG, JPEG, WebP, PDF only; 2 MB photos, 5 MB proofs), stored in the database, and served from `/files/<slot>` only to the student and to reviewers at an institution they applied to.

## Application documents

`Programme.documents` lists the required slots. An empty list means no extra upload. The demo supports up to two files of 5 MB each (PDF, PNG, JPEG or WebP). The server checks the file signatures and the exact required slots. One transaction commits the application and its attachments together. Only the applicant with consent or the receiving provider can download that application's files. Uploads and downloads appear in the student's Data log.

## Submission documents

- [Architecture and data-flow diagram](docs/ARCHITECTURE.md): systems, CamDX calls per record owner, real vs simulated integration points, privacy controls.
- [Submission pack](docs/SUBMISSION.md): how each judging factor is shown, the 5-minute demo script, Q&A answers, pre-pitch checklist.
- **Dataset**: CamDX Hackathon sandbox API (https://sbh-api.tsc.gov.kh) and dataset v1.0 (https://sbh-wiki.tsc.gov.kh/datasets/camdx-dataset-v1.0-json.zip, SHA-256 `ec7d5b99…67808`, frozen 2026-12-02). All people and records are fictional.
- **AI-generated and pre-existing components**: see the declaration in [docs/SUBMISSION.md](docs/SUBMISSION.md#declaration-of-ai-generated-and-pre-existing-components).
