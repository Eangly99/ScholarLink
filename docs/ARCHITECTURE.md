# ScholarLink: architecture and data flow

ScholarLink is a consumer of CamDX. It owns no ministry data. It asks the record owners, through CamDX, only after the student consents, and it keeps the result of each check and its record ID, not copies of ministry documents.

## Data flow

```mermaid
flowchart LR
  subgraph Student["Student (phone)"]
    S1[Explore scholarships<br/>distance + filters in browser]
    S2[Sign in]
    S3[Grant consent<br/>purpose + expiry]
    S4[Apply<br/>+ only the files CamDX can't supply]
    S5[Data log]
  end

  subgraph SL["ScholarLink server (Next.js)"]
    AUTH[Signed session<br/>HMAC-SHA256 cookie]
    CON[(consents)]
    CX[CamDX client<br/>lib/camdx.ts<br/>token stays here]
    EL[Eligibility rules<br/>lib/eligibility.ts<br/>advisory score /100]
    APP[(applications +<br/>application_documents)]
    AUD[(audit_log)]
  end

  subgraph CamDX["CamDX sandbox (sbh-api.tsc.gov.kh)"]
    MOI[MOI<br/>Person, IdentityVerification,<br/>Household]
    MOEYS[MOEYS<br/>EducationRecord BacII + enrollment,<br/>ServiceDefinition, ServiceApplication]
    MOP[MOP<br/>IDPoor Coverage]
    MOSVY[MOSVY<br/>Family Package Coverage]
  end

  CDK[CamDigiKey<br/>simulated AuthAssertion]
  SNAP[(Offline snapshot<br/>camdx-dataset-v1.0<br/>SHA-256 pinned)]
  REV[Reviewer<br/>MOEYS or university]

  S2 --> CDK --> AUTH
  S3 --> CON
  AUTH --> CX
  CON -- consent checked before every lookup --> CX
  CX -- Bearer token, read-only --> MOI & MOEYS & MOP & MOSVY
  CX -. API down or no token .-> SNAP
  CX --> EL --> S4 --> APP
  CX -- every call --> AUD
  APP --> REV
  REV -- recheck under the same consent --> CX
  REV -- document view --> AUD
  AUD --> S5
```

## Integration points

| Integration | Status in the demo | Where |
|---|---|---|
| CamDX sandbox REST API (MOI, MOEYS, coverage endpoints) | **Real** calls with a sandbox token, 4.5 s timeout | `lib/camdx.ts` |
| CamDX published dataset v1.0 (offline fallback) | **Real data**, pinned by SHA-256. Used when the API fails or no token is set (`CAMDX_MODE=snapshot`) | `lib/sandbox.ts` |
| CamDigiKey sign-in (AuthAssertion) | **Simulated**: account picker in the documented shape. Replace `signInStudent` / `signInOfficer` with an OIDC callback | `app/auth/camdigikey`, `app/actions.ts` |
| Consent (Consent object: purpose, scope, expiry) | **Implemented locally**. Every lookup about a person checks for unexpired consent | `lib/db.ts` `consents`, `lib/camdx.ts` `exchange()` |
| Audit (AuditEntry: actor, role, subject, purpose, consent, status) | **Implemented locally**. Every CamDX call and every document view is logged and shown to the student | `lib/db.ts` `audit_log`, `/activity` |
| Reviewer decision | **Local** review queue, scoped to the reviewer's own institution | `app/review`, `app/actions.ts` `decide` |

## CamDX calls made per student check

All run in parallel, then household coverages are fetched for active households only.

| Call | Record owner | Used for |
|---|---|---|
| `GET /moi/open-api/v1/people/{id}` | MOI | Name (Khmer + English), identity status |
| `GET …/people/{id}/identity-verifications` | MOI | eKYC score when identity isn't directly verified |
| `GET …/people/{id}/education-records` | MOEYS | BacII pass/fail and grade, current enrollment |
| `GET …/people/{id}/households` | MOI | Active household membership |
| `GET …/people/{id}/coverages` and `GET …/households/{hid}/coverages` | MOP (IDPoor), MOSVY (Family Package) | Financial need |
| `GET …/people/{id}/service-applications` | MOEYS | Past scholarship history (read-only) |
| `GET /moeys/open-api/v1/service-definitions?service_type=SCHOLARSHIP` | MOEYS | Only list ministry programmes that really exist in CamDX |

## Semantic interoperability

- Field names and enums come straight from the sandbox OpenAPI schemas (`Person`, `EducationRecord`, `Coverage`, `Household`, `ServiceDefinition`, `ServiceApplication`). No local re-modelling. See the types at the top of `lib/camdx.ts`.
- Every check keeps the CamDX **record ID** it relied on, so a reviewer or auditor can trace a decision back to the owner's record.
- Each check names its **record owner** (MOI, MOEYS, MOP, MOSVY). The source organisation comes from `Coverage.source_owner_id`, not from guesses.
- Ministry programmes are paired with CamDX `ServiceDefinition` IDs, and are hidden if the definition is not in the registry.

## Privacy and security

- **Data minimisation**: an application stores the applicant's name, each check's result (pass/fail/missing, grade, year, record ID) and the advisory score. Full ministry records are not copied into ScholarLink's database.
- **Consent first**: no lookup about a person runs without unexpired consent for that person (`exchange()` throws otherwise).
- **Transparency**: the student's Data log lists every lookup and every document view, including the reviewer's.
- **Least privilege**: reviewers only see applications sent to their own institution. Files are served only to the applicant and that reviewer.
- **Token isolation**: the CamDX token is server-only (`import "server-only"`), never sent to the browser.
- **Sessions**: HMAC-SHA256 signed, httpOnly, SameSite=Lax cookies, 8-hour expiry. Tamper and expiry tests in `lib/token.test.ts`.
- **Uploads**: type checked by file signature, not by extension (PDF, PNG, JPEG, WebP only), with size limits. Tests in `lib/sniff.test.ts`.
- **Location**: distance is calculated in the browser. Coordinates never leave the device.

## Moving from demo to pilot

| Demo | Pilot |
|---|---|
| Simulated CamDigiKey | CamDigiKey OIDC, `sub` mapped to MOI person ID |
| SQLite (`node:sqlite`) | Managed Postgres. The queries are plain SQL in `lib/db.ts` |
| Local consent and audit tables | CamDX consent and audit services, if they are offered |
| CSP allows inline scripts | Nonce-based CSP |
