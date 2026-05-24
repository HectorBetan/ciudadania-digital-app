import Link from "next/link";
import { Card, H1, H2, Badge } from "@/components/ui";

export default function Home() {
  return (
    <main className="space-y-4">
      <Card>
        <H1>CDEC-P | Aplicación de instrumentos</H1>
        <p className="mt-2 text-sm text-slate-700">
          Esta aplicación está diseñada para aplicar instrumentos a estudiantes de primaria de forma <b>anónima</b>.
          No recolecta nombres, teléfonos, correos, direcciones, fotos, cuentas, enlaces ni chats reales.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>Estudiante: sin login</Badge>
          <Badge>Docente: /admin</Badge>
          <Badge>Expertos: /expert</Badge>
        </div>
      </Card>

      <Card>
        <H2>Entrar como estudiante</H2>
        <p className="mt-2 text-sm text-slate-700">
          El estudiante debe usar un enlace de sesión del tipo:
          <code className="ml-2 rounded bg-slate-100 px-2 py-1 text-xs">/s/INST_ID/SID</code>
        </p>
      </Card>

      <Card>
        <H2>Panel docente</H2>
        <p className="mt-2 text-sm text-slate-700">Crear sesiones, abrir/cerrar, ver resultados y exportar.</p>
        <Link className="text-sm font-medium underline" href="/admin">Ir a /admin</Link>
      </Card>

      <Card>
        <H2>Portal de expertos</H2>
        <p className="mt-2 text-sm text-slate-700">Juicio de expertos (validez de contenido), CVI y exportes.</p>
        <Link className="text-sm font-medium underline" href="/expert">Ir a /expert</Link>
      </Card>
    </main>
  );
}
