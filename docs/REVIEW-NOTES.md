# Review notes (13 Dec 2026, against the CamDX judging criteria)

Delete this file before submitting.

## Checked and passing

- `npx tsc --noEmit`, `npm test` (22/22), `npx eslint .`, `npm run build`
- Student flow (sign-in, consent, dashboard, application detail, Data log), reviewer flow (queue, decided filter, evidence with record IDs, advisory score, timeline)
- Phone width (375 px): no horizontal overflow, bottom navigation works
- Khmer: landing, consent and dashboard fully translated, no stray English
- Authorization: reviewers limited to their own provider, files checked by bytes, HMAC-signed sessions

## Fixed

- `components/programmes.tsx`: screen readers heard "Did not pass" for a record that was simply not found, and "Verified" for the demo login. They now hear the real state.
- `README.md`: added links to the submission documents, the dataset reference and the AI declaration.
- `components/explorer.tsx`: in Khmer, the dashboard threw a React hydration error. The server wrote "8" but the browser wrote "៨", because Node ignores the `-u-nu-khmr` number format. Digits are now swapped by hand, so both match.

## Still to do before the pitch

1. **Reset demo data.** `data/scholarlink.db` holds about 120 `SIGN_IN` MOI lookups per demo student from older code. In the Data log they look like lookups before consent. SENG Samnang's demo application is also already approved, so the script can't be replayed. Stop the dev server, delete `data/scholarlink.db*`, then restart.
2. **Commit to git.** Nothing is committed yet. `.env.local` and `data/` are gitignored.
3. **Deck.** Done: https://claude.ai/artifact/Tqignr4HkXoNtf6wSRFaoy. Replace `[Team name]` on the cover.
4. **AI declaration and image credits** in `docs/SUBMISSION.md`: confirm the wording.

## Minor, optional

- `/review` with nothing waiting says "No applications match this filter" even when there are decided ones. "Nothing waiting. See Decided." would read better.
- The Khmer consent screen shows the expiry time as "8:25 AM". The English one uses 24-hour time.
