/**
 * Configuración de alcance investigativo.
 *
 * PCDE se conserva en el repositorio y en el modelo de datos como módulo reservado,
 * pero no forma parte visible del flujo principal de tesis actual.
 * Para reactivarlo en una fase futura, cambiar RESEARCH_SCOPE.pcdeVisibleInThesis a true y revisar los textos metodológicos.
 */
export const RESEARCH_SCOPE = {
  thesisLabel: "Ciudadanía digital y razonamiento ético-convivencial",
  primaryModules: ["CDEC-P", "Dilemas ético-convivenciales"],
  pcdeReserved: true,
  pcdeVisibleInThesis: false,
} as const;

export const PCDE_RESERVED_NOTE =
  "PCDE se conserva como módulo reservado para análisis futuros, pero no aparece en el flujo principal de tesis actual.";
