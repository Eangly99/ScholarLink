import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Kantumruy_Pro } from "next/font/google";
import { getT } from "@/lib/i18n";
import "./globals.css";

const instrument = Instrument_Sans({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const kantumruy = Kantumruy_Pro({ subsets: ["khmer", "latin"], variable: "--font-kantumruy", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ScholarLink", template: "%s · ScholarLink" },
  description: "Find scholarships across Cambodia and apply using records verified through CamDX.",
  robots: { index: false }, // hackathon sandbox
};

export const viewport: Viewport = { themeColor: "#f7f8f8", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang, t } = await getT();
  return (
    <html lang={lang} className={`${instrument.variable} ${kantumruy.variable} antialiased`}>
      <body className="min-h-dvh bg-mist">
        <a href="#main" className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-lagoon focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          {t("skip")}
        </a>
        {children}
      </body>
    </html>
  );
}
