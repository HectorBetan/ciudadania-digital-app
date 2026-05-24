import cdec from "@/data/cdec.json";
import dilemmasBank from "@/data/dilemmas.json";
import pcde from "@/data/pcde.json";
import type { Cycle, DilemmaForm, CdecVersion } from "@/lib/types";

export const CDEC = cdec as any;
export const DILEMMAS = dilemmasBank as any;
export const PCDE = pcde as any;

export function getCdecItems(cycle: Cycle, version: CdecVersion) {
  const node = cycle === "23" ? CDEC.cycle23 : CDEC.cycle45;
  const subscales = node.subscales as any[];
  const items = subscales.flatMap(s => s.items.map((it: any) => ({
    id: it.id,
    text: it.text,
    subscaleId: s.id,
    domain: s.domain,
    subscaleName: s.name
  })));
  if (version === "short") {
    // 3 ítems por subescala (los primeros 3)
    const shortItems = subscales.flatMap(s => s.items.slice(0, 3).map((it: any) => ({
      id: it.id,
      text: it.text,
      subscaleId: s.id,
      domain: s.domain,
      subscaleName: s.name
    })));
    return { scale: node.scale as string, items: shortItems };
  }
  return { scale: node.scale as string, items };
}

export function getDilemmasForSession(cycle: Cycle, form: DilemmaForm) {
  const all = (DILEMMAS.dilemmas as any[]).filter(d => {
    if (cycle === "23") return !!d.situation23;
    return !!d.situation45;
  });
  // Según "chat total": A (PRE): D1,D2,D3,D6,D9,D14 ; B (POST): D4,D5,D7,D8,D10,D13
  const map45 = {
    A: ["D1","D2","D3","D6","D9","D14"],
    B: ["D4","D5","D7","D8","D10","D13"]
  } as const;

  const map23 = {
    A: ["D1","D2","D3","D6","D7","D14"],
    B: ["D4","D5","D6","D8","D13","D7"]
  } as const;

  const wanted = (cycle === "45" ? map45[form] : map23[form]) as string[];
  const picked = wanted.map(id => all.find(d => d.id === id)).filter(Boolean);
  // Si por alguna razón falta alguno, completar con los primeros disponibles sin repetir
  const seen = new Set(picked.map((d: any) => d.id));
  for (const d of all) {
    if (picked.length >= 6) break;
    if (!seen.has(d.id)) { picked.push(d); seen.add(d.id); }
  }
  return picked.slice(0, 6);
}

export function getPcdeForm(kind: "student23" | "guardian23" | "student45") {
  return (PCDE.forms as any)[kind] as any[];
}
