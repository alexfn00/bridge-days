import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { LogoMark } from "@/components/LogoMark";
import { Analytics } from "@/components/Analytics";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bridge Days 2027 — Public Holiday & Bridge Day Planner",
    template: "%s | Bridge Days",
  },
  description:
    "Public holidays and bridge day plans for 2027–2028 in China, the US, the UK, Germany and Japan — turn a few days of annual leave into long consecutive breaks.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
        {/*
         * Travelpayouts "Drive" script (affiliate link monetization).
         * strategy="beforeInteractive" bakes it into the <head> of every
         * statically exported page at build time. Account/site id: 629738.
         * See https://emrldtp.com/NjI5NzM4.js?t=629738 — remove this Script
         * if we ever drop Drive in favor of direct affiliate links only.
         */}
        <Script
          id="travelpayouts-drive"
          src="https://emrldtp.com/NjI5NzM4.js?t=629738"
          data-cmp-ab="2"
          strategy="beforeInteractive"
        />
        <Analytics />
        <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur">
          <nav
            aria-label="Main"
            className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6"
          >
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-900 transition hover:text-amber-700"
            >
              <LogoMark size={28} />
              {SITE_NAME}
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-700 transition hover:border-amber-400 hover:text-amber-700"
            >
              About
            </Link>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-zinc-200 bg-zinc-900 text-zinc-400">
          <div className="mx-auto w-full max-w-4xl space-y-2 px-4 py-8 text-xs leading-5 sm:px-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <LogoMark size={20} />
              {SITE_NAME}
            </p>
            <p>
              Holiday dates are compiled from openly licensed datasets and
              cross-checked against each country&apos;s official gazette.
            </p>
            <p>
              This site may earn commissions from partner travel links. See our{" "}
              <Link
                href="/about"
                className="text-amber-400 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-300"
              >
                affiliate disclosure
              </Link>{" "}
              for details.
            </p>
            <p>
              Holiday schedules can change — always confirm with official
              sources before booking travel.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
