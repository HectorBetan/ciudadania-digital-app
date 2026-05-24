"use client";

import React from "react";
import Link from "next/link";
import { AuthGate } from "@/components/auth";
import { Card, H1, H2, Badge } from "@/components/ui";
import { PCDE_RESERVED_NOTE, RESEARCH_SCOPE } from "@/lib/researchConfig";

export default function AnalysisHomePage() {
  return (
    <AuthGate requireRoles={["teacher", "superadmin"]}>
      <main className="space-y-4">
        <Card>
          <H1>Análisis para investigación</H1>
          <p className="mt-2 text-sm text-slate-700">
            Herramientas complementarias al dashboard general para revisar calidad psicométrica, dilemas ético-convivenciales, codificación cualitativa y reportes imprimibles.
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Alcance actual de tesis: {RESEARCH_SCOPE.primaryModules.join(" + ")}. {PCDE_RESERVED_NOTE}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="underline text-sm font-medium" href="/admin">Panel docente</Link>
            <Link className="underline text-sm font-medium" href="/admin/dashboard">Dashboard</Link>
            <Link className="underline text-sm font-medium" href="/admin/operations">Seguimiento operativo</Link>
            <Link className="underline text-sm font-medium" href="/admin/cvi">CVI</Link>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <H2>Banco dinámico / validación</H2>
            <p className="mt-2 text-sm text-slate-700">
              CRUD de ítems, siembra del banco base, umbral mínimo de validación y control de visibilidad para estudiantes.
            </p>
            <div className="mt-3"><Badge>Sprint 5</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/instruments">Abrir banco dinámico</Link>
            <Link className="ml-3 mt-4 inline-block underline text-sm font-medium" href="/admin/instruments/quality">Calidad / alistamiento</Link>
            <Link className="ml-3 mt-4 inline-block underline text-sm font-medium" href="/admin/instruments/import">Importar/exportar ítems</Link>
          </Card>
          <Card>
            <H2>Seguimiento de expertos</H2>
            <p className="mt-2 text-sm text-slate-700">
              Revisa avance por experto, pendientes, comentarios y puntajes bajos para organizar la validación de contenido.
            </p>
            <div className="mt-3"><Badge>Sprint 10</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/expert-progress">Abrir seguimiento de expertos</Link>
          </Card>

          <Card>
            <H2>Análisis por ítems CDEC</H2>
            <p className="mt-2 text-sm text-slate-700">
              Media, desviación, faltantes, correlación ítem-total y alfa si se elimina el ítem.
            </p>
            <div className="mt-3"><Badge>Sprint 2/3</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/analysis/items">Abrir análisis de ítems</Link>
          </Card>

          <Card>
            <H2>Análisis de dilemas</H2>
            <p className="mt-2 text-sm text-slate-700">
              Revisa respuestas abiertas anónimas, señales exploratorias y exporta corpus para codificación cualitativa.
            </p>
            <div className="mt-3"><Badge>Sprint 3</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/analysis/dilemmas">Abrir análisis de dilemas</Link>
          </Card>

          <Card>
            <H2>Codificación manual de dilemas</H2>
            <p className="mt-2 text-sm text-slate-700">
              Aplica una rúbrica docente por participante anónimo y dilema para obtener matriz codificada y exportable.
            </p>
            <div className="mt-3"><Badge>Sprint 4</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/analysis/dilemmas/coding">Abrir codificación</Link>
          </Card>

          <Card>
            <H2>Acuerdo entre codificadores</H2>
            <p className="mt-2 text-sm text-slate-700">
              Calcula acuerdo exacto, acuerdo ponderado y kappa exploratorio sobre las codificaciones manuales de dilemas.
            </p>
            <div className="mt-3"><Badge>Sprint 12</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/analysis/dilemmas/agreement">Abrir acuerdo</Link>
          </Card>

          <Card>
            <H2>Reporte integrado de tesis</H2>
            <p className="mt-2 text-sm text-slate-700">
              Integra pretest/postest, CDEC-P, dilemas codificados, CVI, alfa, alertas de ítems y narrativa metodológica exportable.
            </p>
            <div className="mt-3"><Badge>Sprint 8</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/thesis-report">Abrir reporte integrado</Link>
          </Card>

          <Card>
            <H2>Informe metodológico del instrumento</H2>
            <p className="mt-2 text-sm text-slate-700">
              Documenta snapshot, hash, umbral, ítems incluidos/excluidos, CVI, alistamiento y narrativa para anexos de tesis.
            </p>
            <div className="mt-3"><Badge>Sprint 13</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/methodology-report">Abrir informe metodológico</Link>
            <Link className="mt-2 inline-block underline text-sm font-medium" href="/admin/ethics">Abrir control ético/documental</Link>
          </Card>

          <Card>
            <H2>Reporte imprimible por sesión</H2>
            <p className="mt-2 text-sm text-slate-700">
              Genera un informe narrativo por institución o sesión, listo para imprimir o guardar como PDF.
            </p>
            <div className="mt-3"><Badge>Sprint 2</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/reports">Abrir reportes</Link>
          </Card>
          <Card>
            <H2>Seguimiento operativo</H2>
            <p className="mt-2 text-sm text-slate-700">
              Controla sesiones, conteos esperados, envíos recibidos, banderas de calidad y duración promedio.
            </p>
            <div className="mt-3"><Badge>Sprint 3</Badge></div>
            <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/operations">Abrir seguimiento</Link>
          </Card>

          {RESEARCH_SCOPE.pcdeVisibleInThesis ? (
            <Card>
              <H2>Cruces PCDE × CDEC</H2>
              <p className="mt-2 text-sm text-slate-700">
                Relaciona perfil de consumo digital con puntajes agregados de ciudadanía digital.
              </p>
              <div className="mt-3"><Badge>Módulo reservado activo</Badge></div>
              <Link className="mt-4 inline-block underline text-sm font-medium" href="/admin/analysis/pcde-cdec">Abrir cruces</Link>
            </Card>
          ) : null}
        </div>
      </main>
    </AuthGate>
  );
}
