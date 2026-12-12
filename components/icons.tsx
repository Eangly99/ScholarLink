import type { SVGProps } from "react";

// One stroke family: 24px grid, 1.75 stroke, round caps. Decorative by default; label the control, not the icon.
const base = (props: SVGProps<SVGSVGElement>) => ({
  width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...props,
});

type P = SVGProps<SVGSVGElement>;
export const Search = (p: P) => <svg {...base(p)}><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>;
export const Pin = (p: P) => <svg {...base(p)}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>;
export const Sliders = (p: P) => <svg {...base(p)}><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></svg>;
export const Paperclip = (p: P) => <svg {...base(p)}><path d="m20 11-8.4 8.4a5.5 5.5 0 0 1-7.8-7.8L13 2.5a3.8 3.8 0 0 1 5.4 5.4L9.3 17a2 2 0 0 1-2.8-2.8l8-8"/></svg>;
export const Check = (p: P) => <svg {...base(p)}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const Cross = (p: P) => <svg {...base(p)}><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" /></svg>;
export const Dash = (p: P) => <svg {...base(p)}><path d="M7 12h10" /></svg>;
export const Clock = (p: P) => <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>;
export const Arrow = (p: P) => <svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const Back = (p: P) => <svg {...base(p)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>;
export const Id = (p: P) => <svg {...base(p)}><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="11" r="2.2" /><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13.5h3" /></svg>;
export const Cap = (p: P) => <svg {...base(p)}><path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z" /><path d="M6.5 11.5v4c1.5 1.4 3.4 2 5.5 2s4-.6 5.5-2v-4M21.5 9.5v5" /></svg>;
export const School = (p: P) => <svg {...base(p)}><path d="M3.5 20.5h17M5 20.5V10l7-4.5 7 4.5v10.5" /><path d="M10 20.5v-5h4v5M12 9.5v.01" /></svg>;
export const Home = (p: P) => <svg {...base(p)}><path d="M4 10.5L12 4l8 6.5V20H4v-9.5z" /><path d="M9.5 20v-5.5h5V20" /></svg>;
export const Key = (p: P) => <svg {...base(p)}><circle cx="8" cy="15" r="4" /><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l1.8 1.8" /></svg>;
export const List = (p: P) => <svg {...base(p)}><path d="M9 6.5h11M9 12h11M9 17.5h11" /><circle cx="4.5" cy="6.5" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="17.5" r="1" /></svg>;
export const Eye = (p: P) => <svg {...base(p)}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></svg>;
export const Logout = (p: P) => <svg {...base(p)}><path d="M14 4.5H6.5a2 2 0 00-2 2v11a2 2 0 002 2H14M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5" /></svg>;
export const Globe = (p: P) => <svg {...base(p)}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z" /></svg>;
export const Inbox = (p: P) => <svg {...base(p)}><path d="M3.5 13.5l2.6-7.2a1.5 1.5 0 011.4-1h9a1.5 1.5 0 011.4 1l2.6 7.2V18a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18v-4.5z" /><path d="M3.5 13.5h5l1 2h5l1-2h5" /></svg>;
export const Shield = (p: P) => <svg {...base(p)}><path d="M12 3.5l7.5 3v5.2c0 4.4-3.1 7.7-7.5 8.8-4.4-1.1-7.5-4.4-7.5-8.8V6.5l7.5-3z" /><path d="M8.8 12l2.2 2.2 4.2-4.4" /></svg>;
export const User = (p: P) => <svg {...base(p)}><circle cx="12" cy="8.5" r="3.75" /><path d="M4.75 19.5c1.2-3.3 4-5 7.25-5s6.05 1.7 7.25 5" /></svg>;
export const Refresh = (p: P) => <svg {...base(p)}><path d="M19.5 12a7.5 7.5 0 01-13.1 5M4.5 12a7.5 7.5 0 0113.1-5M17.6 3.5V7h-3.5M6.4 20.5V17h3.5" /></svg>;
export const Camera = (p: P) => <svg {...base(p)}><path d="M4.5 8.5a2 2 0 012-2h1.8l1.4-2h4.6l1.4 2h1.8a2 2 0 012 2v9a2 2 0 01-2 2h-11a2 2 0 01-2-2z" /><circle cx="12" cy="13" r="3.25" /></svg>;
export const Chevron = (p: P) => <svg {...base(p)}><path d="M7 10l5 5 5-5" /></svg>;
