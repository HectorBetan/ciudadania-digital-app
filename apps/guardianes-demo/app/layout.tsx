import type { Metadata } from "next";
import "../../../src/app/globals.css";
import { OvaProjectFooter } from "@/components/ova/OvaProjectFooter";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: "Guardianes Digitales · Ciudad Conecta",
  description: "Explora Ciudad Conecta y sus seis misiones de ciudadanía digital.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body><a href="#page-content" className="sr-only focus:not-sr-only">Saltar al contenido</a><div id="page-content" tabIndex={-1}>{children}</div><OvaProjectFooter /></body></html>;
}
