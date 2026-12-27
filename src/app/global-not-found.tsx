import type { Metadata } from "next";
import Link from "next/link";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { SearchX } from "lucide-react";
import { themeInitScript } from "@/lib/theme-script";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "404 — Page Not Found | Skill Studio",
  description: "The requested page could not be found.",
};

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <div className="studio-backdrop flex min-h-screen items-center justify-center px-4 py-16">
          <div className="studio-card max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-muted text-ink-subtle">
              <SearchX className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-accent-ink">
              404 · Not Found
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Page not found
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              The skill or URL you requested does not exist in Skill Studio.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-subtle">
              Trang hoặc skill bạn đang tìm không tồn tại trong kho dữ liệu.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                href="/en"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                English Home
              </Link>
              <Link
                href="/vi"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
              >
                Trang chủ VI
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
