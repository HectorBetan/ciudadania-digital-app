import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CDEC-P | Ciudadanía digital y ética-convivencia",
  description: "Aplicación para aplicación de instrumentos (anónimo)"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-5xl p-4">
          {children}
        </div>
      </body>
    </html>
  );
}
