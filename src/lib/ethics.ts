import type { SessionDoc } from "@/lib/types";

export type EthicsControl = {
  requireBeforeStart?: boolean;
  applicationEnabled?: boolean;
  institutionalAuthorizationStatus?: "pending" | "approved" | "not_required" | "not_approved";
  institutionalAuthorizationReference?: string;
  consentExpected?: number;
  consentReceived?: number;
  assentExpected?: number;
  assentReceived?: number;
  noPIIConfirmed?: boolean;
  dataUseScopeConfirmed?: boolean;
  aiUseDeclared?: boolean;
  riskProtocolReady?: boolean;
  hypotheticalCasesConfirmed?: boolean;
  aggregatedResultsConfirmed?: boolean;
  notes?: string;
  updatedAtISO?: string;
  updatedByRole?: "teacher" | "superadmin" | "system";
};

export type EthicsReadiness = {
  status: "ready" | "warning" | "blocked";
  label: string;
  checks: { severity: "ok" | "warning" | "critical"; title: string; detail: string }[];
  consentCoverage: number | null;
  assentCoverage: number | null;
};

function n(value: any): number | undefined {
  const x = Number(value);
  return Number.isFinite(x) && x >= 0 ? x : undefined;
}

function pct(received?: number, expected?: number) {
  if (!expected || expected <= 0) return null;
  return Math.min(100, Math.round(((received ?? 0) / expected) * 1000) / 10);
}

export function defaultEthicsControl(session?: Partial<SessionDoc> | null): EthicsControl {
  const expected = n(session?.expectedParticipants);
  return {
    requireBeforeStart: false,
    applicationEnabled: false,
    institutionalAuthorizationStatus: "pending",
    institutionalAuthorizationReference: "",
    consentExpected: expected,
    consentReceived: 0,
    assentExpected: expected,
    assentReceived: 0,
    noPIIConfirmed: true,
    dataUseScopeConfirmed: true,
    aiUseDeclared: true,
    riskProtocolReady: false,
    hypotheticalCasesConfirmed: true,
    aggregatedResultsConfirmed: true,
    notes: "",
    updatedByRole: "system",
  };
}

export function normalizeEthicsControl(control?: EthicsControl | null, session?: Partial<SessionDoc> | null): EthicsControl {
  const base = defaultEthicsControl(session);
  return { ...base, ...(control ?? {}) };
}

export function evaluateEthicsReadiness(control?: EthicsControl | null, session?: Partial<SessionDoc> | null): EthicsReadiness {
  const c = normalizeEthicsControl(control, session);
  const checks: EthicsReadiness["checks"] = [];

  if (c.institutionalAuthorizationStatus === "approved" || c.institutionalAuthorizationStatus === "not_required") {
    checks.push({ severity: "ok", title: "Autorización institucional", detail: "La autorización institucional está aprobada o marcada como no requerida." });
  } else if (c.institutionalAuthorizationStatus === "not_approved") {
    checks.push({ severity: "critical", title: "Autorización institucional", detail: "La autorización institucional está marcada como no aprobada." });
  } else {
    checks.push({ severity: "warning", title: "Autorización institucional", detail: "La autorización institucional aparece pendiente." });
  }

  const consentExpected = n(c.consentExpected);
  const consentReceived = n(c.consentReceived) ?? 0;
  const assentExpected = n(c.assentExpected);
  const assentReceived = n(c.assentReceived) ?? 0;
  const consentCoverage = pct(consentReceived, consentExpected);
  const assentCoverage = pct(assentReceived, assentExpected);

  if (consentExpected && consentReceived < consentExpected) {
    checks.push({ severity: c.requireBeforeStart ? "critical" : "warning", title: "Consentimientos de acudientes", detail: `${consentReceived}/${consentExpected} consentimientos registrados de forma agregada.` });
  } else if (consentExpected) {
    checks.push({ severity: "ok", title: "Consentimientos de acudientes", detail: `${consentReceived}/${consentExpected} consentimientos registrados de forma agregada.` });
  } else {
    checks.push({ severity: "warning", title: "Consentimientos de acudientes", detail: "No se definió conteo esperado de consentimientos. Registra solo conteos agregados, no nombres." });
  }

  if (assentExpected && assentReceived < assentExpected) {
    checks.push({ severity: c.requireBeforeStart ? "critical" : "warning", title: "Asentimientos de estudiantes", detail: `${assentReceived}/${assentExpected} asentimientos registrados de forma agregada.` });
  } else if (assentExpected) {
    checks.push({ severity: "ok", title: "Asentimientos de estudiantes", detail: `${assentReceived}/${assentExpected} asentimientos registrados de forma agregada.` });
  } else {
    checks.push({ severity: "warning", title: "Asentimientos de estudiantes", detail: "No se definió conteo esperado de asentimientos. Registra solo conteos agregados, no nombres." });
  }

  const booleans: Array<[keyof EthicsControl, string, string]> = [
    ["noPIIConfirmed", "Mínima recolección de datos", "Se confirma que no se solicitarán nombres, teléfonos, correos, fotos ni identificadores personales de estudiantes."],
    ["dataUseScopeConfirmed", "Uso académico y agregado", "Se confirma que los datos se usarán solo para fines pedagógicos/investigativos y de forma agrupada."],
    ["aiUseDeclared", "Uso responsable de IA", "Se declara que no se ingresarán datos personales de estudiantes en herramientas de IA."],
    ["riskProtocolReady", "Ruta de cuidado ante casos sensibles", "Se tiene prevista la ruta institucional si surge una situación real de convivencia o ciberacoso."],
    ["hypotheticalCasesConfirmed", "Casos hipotéticos", "Los dilemas y situaciones se aplican como casos hipotéticos, sin exponer experiencias reales de estudiantes."],
    ["aggregatedResultsConfirmed", "Resultados agrupados", "Los resultados se reportarán en forma agregada, evitando identificación individual."],
  ];

  for (const [key, title, detail] of booleans) {
    checks.push({ severity: c[key] ? "ok" : (c.requireBeforeStart ? "critical" : "warning"), title, detail: c[key] ? detail : `Pendiente: ${detail}` });
  }

  if (c.applicationEnabled) {
    checks.push({ severity: "ok", title: "Habilitación de aplicación", detail: "La sesión está marcada como habilitada desde el control ético/documental." });
  } else {
    checks.push({ severity: c.requireBeforeStart ? "critical" : "warning", title: "Habilitación de aplicación", detail: "La sesión todavía no está marcada como habilitada desde el control ético/documental." });
  }

  const critical = checks.some((x) => x.severity === "critical");
  const warning = checks.some((x) => x.severity === "warning");
  const status: EthicsReadiness["status"] = critical ? "blocked" : warning ? "warning" : "ready";
  return {
    status,
    label: status === "ready" ? "Habilitada" : status === "warning" ? "Con pendientes" : "Bloqueada",
    checks,
    consentCoverage,
    assentCoverage,
  };
}

export function buildEthicsNarrative(args: { instId: string; session?: Partial<SessionDoc> | null; control?: EthicsControl | null }) {
  const { instId, session } = args;
  const c = normalizeEthicsControl(args.control ?? (session as any)?.ethicsControl, session);
  const r = evaluateEthicsReadiness(c, session);
  const sessionLabel = session?.sid ?? "sesión seleccionada";
  const consent = c.consentExpected ? `${c.consentReceived ?? 0}/${c.consentExpected}` : "sin conteo esperado definido";
  const assent = c.assentExpected ? `${c.assentReceived ?? 0}/${c.assentExpected}` : "sin conteo esperado definido";
  return [
    `Control ético/documental de la ${sessionLabel} (${instId}). Estado general: ${r.label}.`,
    `La aplicación del instrumento se gestiona bajo el principio de mínima recolección: no se deben solicitar nombres, teléfonos, correos, fotografías, usuarios de redes sociales ni documentos de identidad de estudiantes. Las respuestas se registran con códigos sin nombres y los resultados se comunican agrupados.`,
    `La autorización institucional se encuentra en estado: ${c.institutionalAuthorizationStatus ?? "pendiente"}${c.institutionalAuthorizationReference ? `, con referencia interna ${c.institutionalAuthorizationReference}` : ""}. Los consentimientos de acudientes se registran únicamente como conteo agregado (${consent}) y los asentimientos estudiantiles como conteo agregado (${assent}).`,
    `Se confirma que los dilemas deben presentarse como casos hipotéticos, que los resultados no se usarán para calificar o sancionar estudiantes y que cualquier situación sensible real debe canalizarse por las rutas institucionales de convivencia.`,
    `El uso de IA queda limitado a apoyo pedagógico, organización, redacción o sistematización de información no identificable; no se ingresarán datos personales ni información sensible de estudiantes en herramientas de IA.`,
  ].join("\n\n");
}

export function buildParentConsentTemplate(args: { institutionName?: string; sessionLabel?: string }) {
  const institutionName = args.institutionName || "Institución Educativa Guillermo Valencia";
  const sessionLabel = args.sessionLabel || "instrumento de ciudadanía digital y convivencia digital";
  return `Modelo orientador de consentimiento informado para acudientes\n\n${institutionName}\n\nEstimado(a) acudiente:\n\nLa institución desarrollará una actividad pedagógica e investigativa relacionada con ciudadanía digital, convivencia, privacidad, respeto, empatía y toma de decisiones responsables en entornos digitales. La actividad corresponde a ${sessionLabel}.\n\nEl instrumento no es una evaluación de nota, no busca sancionar estudiantes y no solicitará nombres, documentos, teléfonos, correos, fotografías, usuarios de redes sociales ni información privada de la familia. Las respuestas se registran con códigos sin nombres y los resultados se comunican de forma agrupada. El equipo investigador puede revisar respuestas individuales para codificar los casos abiertos. Los textos y el contexto de un grupo pequeño pueden limitar el anonimato.\n\nLa participación tiene un propósito formativo. Las situaciones presentadas serán hipotéticas y estarán orientadas a reflexionar sobre el respeto, la privacidad y la convivencia digital. Si durante el proceso aparece una situación real que requiera atención, esta será tratada por las rutas institucionales correspondientes.\n\nEl uso de inteligencia artificial, si se emplea en el proyecto, será únicamente como apoyo pedagógico o investigativo con información no identificable. No se ingresarán datos personales de estudiantes en herramientas de IA.\n\nAutorizo la participación de mi acudido(a) en esta actividad pedagógica e investigativa, bajo las condiciones de privacidad, cuidado y uso agrupado de la información descritas anteriormente.\n\nFirma del acudiente: ______________________________\nFecha: ______________________________`;
}

export function buildStudentAssentTemplate(args: { sessionLabel?: string }) {
  const sessionLabel = args.sessionLabel || "actividad sobre ciudadanía digital y convivencia";
  return `Modelo orientador de asentimiento para estudiantes\n\nVas a participar en una ${sessionLabel}.\n\nEsta actividad no es para nota. Queremos conocer tus ideas sobre el respeto, la privacidad, la empatía y la convivencia en internet. No debes escribir tu nombre, ni el nombre de compañeros, ni contar información privada.\n\nResponderás algunas afirmaciones y casos imaginarios. Puedes responder con sinceridad. Tus respuestas se revisarán en grupo, sin decir quién respondió cada cosa.\n\nSi alguna situación te incomoda o te recuerda un problema real, puedes pedir ayuda al docente. La actividad busca aprender y cuidarnos, no señalar ni castigar a nadie.\n\nAcepto participar en esta actividad de manera tranquila y respetuosa.\n\nFirma o marca del estudiante: ______________________________\nFecha: ______________________________`;
}
