---
name: ScholarLink
description: Bilingual scholarship applications with consent-based record checks.
colors:
  ink: "#1d2024"
  muted: "#595e66"
  mist: "#f7f8f8"
  line: "#dfe1e4"
  line-strong: "#969ba4"
  disabled: "#727681"
  surface: "#ffffff"
  lagoon: "#494674"
  lagoon-deep: "#191829"
  lagoon-tint: "#e3e4fa"
  mint: "#2bb596"
  mint-ink: "#0b6b55"
  mint-tint: "#e2f6f0"
  amber: "#c98a12"
  amber-ink: "#8a5a00"
  amber-tint: "#fdf3dc"
  coral: "#d4524e"
  coral-ink: "#a8322f"
  coral-tint: "#fbe7e6"
typography:
  display:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  section:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  body-khmer:
    fontFamily: "Kantumruy Pro, Instrument Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  button:
    fontFamily: "Instrument Sans, Kantumruy Pro, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
rounded:
  tag: "6px"
  field: "12px"
  card: "16px"
  panel: "22px"
  full: "9999px"
spacing:
  row: "16px"
  card: "20px"
  gutter: "24px"
  section: "56px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "8px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.lagoon}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.full}"
    padding: "8px 20px"
    height: "44px"
  button-quiet:
    textColor: "{colors.lagoon}"
    rounded: "8px"
    padding: "0 8px"
    height: "44px"
  nav-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "44px"
  pill-ok:
    backgroundColor: "{colors.mint-tint}"
    textColor: "{colors.mint-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  pill-missing:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  pill-rejected:
    backgroundColor: "{colors.coral-tint}"
    textColor: "{colors.coral-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  ledger-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  summary-panel:
    backgroundColor: "{colors.lagoon-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
  input-textarea:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 14px"
---

# Design System: ScholarLink

## Overview

**Creative North Star: "The student handbook"**

Students should be able to spot a scholarship, see which records are ready and understand the next step on a phone. The public page introduces the experience with a large headline and a student preview. Working screens put the facts first.

Lavender groups related facts. White rows carry the details. Campus photographs distinguish programmes, while reviewers get a compact table for comparing applications.

**Key Characteristics:**
- A monochrome link mark and ScholarLink wordmark on light backgrounds.
- Charcoal actions and pale lavender summaries.
- A named check and a distinct status glyph for each record.
- English and Khmer layouts with room for wrapping.

## Colors

### Primary
Use Ink for headings, primary actions and selected navigation. The `lagoon` names in the code now refer to violet: deep for hovered text, regular for links and focus, tint for summaries and the reviewer table heading.

### Secondary
Mint means verified, eligible or approved. Amber means missing or under review. Coral means failure or rejection. Submitted applications use the lavender pair.

**The Verdict Rule.** Pair each state with a word and a glyph. Use the dark state ink on its matching tint.

### Neutral
Mist is the page ground, white is the working surface, and Line separates rows. Use Muted for secondary copy, Line Strong for control outlines and Disabled for unavailable actions.

## Typography

Instrument Sans leads in English. The landing display scales up to 96px, with a lighter 400 italic second line. Use sentence case inside the app. The dashboard and queue titles scale from 30 to 42px, detail headings from 28 to 36px, and section headings from 23 to 26px. Use 15–17px for body text and tabular numerals for dates, counts and scores.

**The Khmer Room Rule.** Use Kantumruy Pro with normal tracking, 1.75 body leading and at least 13px for small labels. Keep Khmer display text upright and allow 1.5 leading.

## Layout

The public page is centred at up to 1440px. Its headline and navigation align inside the outer panel edge. Below 768px the preview follows the action. Public programme details expand in place. The public list and student grid share a search field, expandable filters and a sort menu. Keep the distance origin and result count visible with filters closed.

Student and sign-in pages use a 1024px column with 16px phone gutters and 24px from 640px. Sign-in instructions and choices sit side by side from 768px. The student programme grid switches from one to two columns there too.

Reviewers have 1152px of working width. The queue changes from stacked rows to a table at 768px. Review details put a sticky 340px decision column alongside evidence at 1024px.

## Elevation & Depth

Use the subtle `card` shadow on lists. Reserve `lift` for the account popover, floating mobile navigation and institution hover. The dimensional phone is a public-page illustration. Keep working surfaces flat.

## Shapes

Use full rounding for actions, avatars and short statuses. Fields and photos have 12px corners, lists 16px and student summaries 22px. Use a single thin divider between adjacent rows. Institution crests retain their 28% corners.

## Components

### Actions and fields
Use `btn` from `components/ui.tsx`. Primary buttons turn violet on hover. The outlined secondary button darkens its border. Quiet links lead back to the previous screen. Give actions at least 44px height and allow wrapping. Fields use a light fill and a visible violet focus border. Pending submissions keep their status text and block duplicate actions.

### Navigation
Students have inline navigation on desktop and a floating charcoal bar with three labelled destinations on mobile. Reserve bottom space including the safe area. The avatar opens a native popover for profile, language and sign-out. The reviewer header puts the organisation beside the brand, with language and sign-out at the end.

### Programmes and records
Programme photos carry one eligibility or application status. Keep the award, requirements, closing date and action visible. Use View when an application exists or a requirement is missing. Keep the whole card keyboard accessible.

List extra files with the paperclip icon. On the application screen, separate file requests from verified records and show each file's purpose, selection state and replacement control. Reviewers see these as manual checks.

The dashboard names each check. Its summary links to the full profile ledger. Use a 36px status circle, the record kind, a plain result and a next step for missing records. The Data log names the sources. Evidence settles over 420ms from an already visible state.

### Image sources
The link mark is supplied by the project. The following locally served Unsplash crops illustrate demo programmes and a fictional student, not the named institutions or an actual applicant:

- [Campus](https://images.unsplash.com/photo-1562774053-701939374585) · [Library](https://images.unsplash.com/photo-1498243691581-b145c3f54a5a) · [Students](https://images.unsplash.com/photo-1523240795612-9a054b0db644) · [Seminar](https://images.unsplash.com/photo-1524178232363-1fb2b075b655) · [Portrait](https://images.unsplash.com/photo-1524504388940-b1c1722653e1)
- [Engineering](https://images.unsplash.com/photo-1518770660439-4636190af475) · [Business](https://images.unsplash.com/photo-1519389950473-47ba0277781c) · [Computing](https://images.unsplash.com/photo-1516321318423-f06f85e504b3) · [Agriculture](https://images.unsplash.com/photo-1500382017468-9049fed747ef)

## Do's and Don'ts

- Do check both languages at narrow widths and allow full institution names to wrap.
- Do use visible keyboard focus, 44px targets and reduced motion.
- Do keep programme imagery local and mark sandbox content as fictional.
- Don't use status colour alone to communicate a result.
- Don't repeat the same information in badges, banners and headings.
- Don't use the landing display treatment for working screens.
