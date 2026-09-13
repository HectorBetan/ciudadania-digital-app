import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ciudadanía digital y convivencia escolar",
  description: "Aplicación anónima para instrumentos escolares de ciudadanía digital y convivencia",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-6xl p-4 sm:p-6">
          {children}
        </div>
      </body>
    </html>
  );
}
