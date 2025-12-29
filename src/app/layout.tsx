import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Catapult | Viral Cat Video Agent",
  description:
    "Automate viral cat video generation, scheduling, and YouTube uploads with an AI-powered content pipeline.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-100`}
      >
        <div className="min-h-screen">
          <header className="border-b border-slate-800 bg-slate-950/60 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-xl font-semibold text-purple-300">
                  🐾
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight text-white">Catapult</h1>
                  <p className="text-xs text-slate-400">
                    Viral cat video studio & automation control centre
                  </p>
                </div>
              </div>
              <nav className="flex items-center gap-4 text-sm text-slate-300">
                <Link href="/" className="transition hover:text-white">
                  Dashboard
                </Link>
                <Link href="/studio" className="transition hover:text-white">
                  Studio
                </Link>
                <Link href="/automations" className="transition hover:text-white">
                  Automations
                </Link>
                <Link href="/settings" className="transition hover:text-white">
                  Settings
                </Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl px-4 py-10">{children}</main>
          <footer className="border-t border-slate-900/60 bg-slate-950/60">
            <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
              Built for autonomous cat content pipelines. Configure OPENAI and YouTube credentials
              in environment variables before running the agent.
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
