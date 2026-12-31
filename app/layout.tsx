import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { LogoMark } from "@/components/LogoMark";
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
      <body className="flex min-h-full flex-col bg-white text-zinc-900">
        <header className="border-b border-zinc-200">
          <nav
            aria-label="Main"
            className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-4 sm:px-6"
          >
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-semibold tracking-tight text-zinc-900"
            >
              <LogoMark size={28} />
              {SITE_NAME}
            </Link>
            <Link
              href="/about"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              About
            </Link>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-zinc-200">
          <div className="mx-auto w-full max-w-4xl space-y-1 px-4 py-6 text-xs leading-5 text-zinc-500 sm:px-6">
            <p>
              Holiday dates are compiled from openly licensed datasets and
              cross-checked against each country&apos;s official gazette.
            </p>
            <p>
              This site may earn commissions from partner travel links. See our{" "}
              <Link
                href="/about"
                className="underline hover:text-zinc-700"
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
