import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { InstrumentInstall } from "@/components/InstrumentInstall";
import { authorCredit } from "@/lib/ova/credits";

export const metadata: Metadata = {
  manifest: "/instrument.webmanifest",
  title: "Ciudadanía digital y convivencia escolar",
  description: "Instrumentos escolares y OVA de ciudadanía digital y convivencia",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <a href="#page-content" className="platform-chrome sr-only fixed left-4 top-4 z-50 rounded-xl bg-white p-3 font-semibold focus:not-sr-only focus:fixed">Saltar al contenido</a>
        <header className="platform-chrome border-b border-[var(--platform-line)] bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="flex min-h-11 items-center gap-3 font-bold text-[var(--platform-navy)]" aria-label="Ciudadanía digital · Inicio">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-700 to-violet-600 text-white">CD</span>
              <span>Ciudadanía digital<span className="block text-xs font-normal text-slate-600">Aprender a convivir</span></span>
            </Link>
            <Link href="/participar" className="platform-link text-[var(--platform-blue)] hover:bg-blue-50">Entrar con un código</Link>
            <InstrumentInstall />
          </div>
        </header>
        <div id="page-content" tabIndex={-1} className="mx-auto max-w-6xl p-4 focus:outline-none sm:p-6">
          {children}
        </div>
        <footer className="platform-authors">{authorCredit}</footer>
      </body>
    </html>
  );
}
