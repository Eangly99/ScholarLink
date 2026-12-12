# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Students** (about 17–19, just finished high school), mostly on phones, applying for scholarships at public universities (MOEYS programmes) and at private universities and colleges.
- **Scholarship reviewers** at MOEYS or a university, working on laptops, deciding a queue of applications.
- **First audience:** CamDX Hackathon 2026 judges. The product should still be shaped like something ready for a pilot.

## Product Purpose
Students find nearby scholarships, sign in with CamDigiKey and give consent. ScholarLink checks MOI identity, MOEYS BacII results and enrollment, and MOP/MOSVY household support through CamDX. Students see which programmes need no uploads and which ask for additional materials such as a recommendation letter.

## Positioning
ScholarLink keeps the results and IDs of ministry checks, not copies of ministry documents. Student-supplied application files are stored separately for manual review by the receiving provider. The Data log shows record lookups and application document access.

## Operating Context
- Data comes from the CamDX Hackathon sandbox API (read-only, fictional, frozen at 2026-12-02). Docs: https://sbh-api.tsc.gov.kh/openapi.json and https://sbh-wiki.tsc.gov.kh/.
- CamDigiKey sign-in and consent are mocked in the shapes the wiki documents (AuthAssertion, Consent, AuditEntry). The real service is not in the sandbox.
- The five demo profiles come from the public v1.0 dataset. Record checks identify the sandbox API or the offline snapshot and expose source record IDs. Simulated login is labelled separately from MOI verification and earns no score.
- Consent is bound to a person and session expiry. Reviewers use saved results if consent has expired. Historical MOEYS service applications are read-only and separate from the local application timeline.
- The demo catalogue pairs two MOEYS sandbox services and six local awards with six real Cambodian campuses. The awards, requirements and university affiliations are fictional.

## Capabilities and Constraints
- Roles: STUDENT (apply, track status, see who looked up their data) and OFFICER (one queue per provider: approve or reject with a note).
- Bilingual Khmer / English with a toggle. Khmer names come from MOI records.
- Next.js 16 App Router, server-rendered. The CamDX token stays on the server. Data is stored in SQLite (`node:sqlite`).
- Campus distances are straight-line estimates, calculated in the browser from a chosen city or optional device location.
- Out of scope for now: MEF open data, notifications, real CamDigiKey OIDC.

## Brand Commitments
- Name: ScholarLink. It has its own identity, not a ministry look. No official seals or logos, and no page should pass as a real government site.
- The user will provide a logo in the project assets. Until it arrives, use a wordmark.
- Voice: warm and plain. Short sentences, second person, reassuring ("We found your BacII result. Nothing to upload.").

## Evidence on Hand
- Live sandbox records (fictional people with Khmer and English names, BacII grades, enrollment, household coverage).
- No real testimonials, statistics, partner logos or adoption numbers exist. Do not invent them.

## Product Principles
1. Nothing to upload: if a record owner holds the fact, fetch it, don't ask for it.
2. Every fact names its source.
3. Consent before any lookup. The student can see every lookup.
4. Missing data gets a next step, never a dead end.
5. The reviewer decides. The score only advises.

## Accessibility & Inclusion
WCAG 2.2 AA. Phone-first for students, including low-end Android over mobile data. Khmer script must render at a comfortable size and line height. Status is never shown by colour alone.
