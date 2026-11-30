import { ovaMissions } from "../ova/catalog";
import { challenges } from "../ova/challenges";
import { educationalSave, type LocalSession } from "./database";
import { demoName } from "../ova/preferences";
import type { GameSave } from "../ova/gameState";
import type { VisitMemory } from "../ova/mauricioVisit";

export interface DemoExport {
  schemaVersion: 1; source: "guardianes-digitales"; exportedAt: string; visit?: VisitMemory;
  session: { id: string; appVersion: string; contentVersion: string; createdAt: string; updatedAt: string; archived: boolean };
  displayName: string; save: GameSave; synchronization: "local" | "pending" | "confirmed" | "conflict";
}
/** Explicit allowlist: no auth UID, receipt token, recovery code or transport metadata. */
export function exportSnapshot(session: LocalSession, sync: DemoExport["synchronization"] = "local", current?: GameSave, name = session.name): DemoExport {
  return { schemaVersion: 1, source: "guardianes-digitales", exportedAt: new Date().toISOString(), ...(session.visit ? { visit: session.visit } : {}),
    session: { id: session.id, appVersion: session.appVersion, contentVersion: session.contentVersion, createdAt: session.createdAt, updatedAt: session.updatedAt, archived: session.archived },
    displayName: demoName(name), save: educationalSave(current ?? session.save), synchronization: sync };
}
export function exportTables(data: DemoExport): Record<string, (string | number | boolean)[][]> {
  const missions: (string | number | boolean)[][] = [["Sesión", "Misión", "Título", "Completada", "Momento"]];
  const decisions: (string | number | boolean)[][] = [["Sesión", "Misión", "Campo", "Pregunta", "Respuesta"]];
  const activities: (string | number | boolean)[][] = [["Sesión", "Misión", "Actividad", "Respuesta"]];
  for (const mission of ovaMissions) {
    const value = data.save.progress.missions[mission.id];
    missions.push([data.session.id, mission.id, mission.title, Boolean(value?.completed), value?.moment ?? 0]);
    if (!value) continue;
    for (const [key, prompt] of [["initialChoice", "Decisión inicial"], ["initialReason", "Razón inicial"], ["creation", "Mi propuesta"], ["finalChoice", "Decisión final"], ["finalReason", "Razón final"], ["exit", "Idea que me llevo"]] as const) {
      const answer = key.endsWith("Choice") ? mission.choices.find(c => c.id === value[key])?.label ?? value[key] : value[key];
      decisions.push([data.session.id, mission.id, key, prompt, answer]);
    }
    value.routeAnswers.forEach((answer, index) => activities.push([data.session.id, mission.id, `Ruta ${index + 1}`, answer]));
    value.miniGame.forEach((answer, index) => activities.push([data.session.id, mission.id, `Actividad ${index + 1}`, answer]));
    if (value.workshop) activities.push([data.session.id, mission.id, "Taller", JSON.stringify(value.workshop)]);
  }
  return {
    "Sesión": [["ID", "Nombre de juego", "Creada", "Actualizada", "Archivada", "Sincronización"], [data.session.id, data.displayName, data.session.createdAt, data.session.updatedAt, data.session.archived, data.synchronization]],
    "Misiones": missions, "Decisiones": decisions, "Actividades": activities,
    "Desafíos": [["Sesión", "Desafío", "Nombre", "Puntos recreativos", "Completado"], ...challenges.map(c => [data.session.id, c.id, c.title, data.save.challenges?.best[c.id]?.score ?? 0, Boolean(data.save.challenges?.best[c.id])])],
    "Metadatos": [["Campo", "Valor"], ["Origen", data.source], ["Esquema", data.schemaVersion], ["Aplicación", data.session.appVersion], ["Contenido", data.session.contentVersion], ["Exportación", data.exportedAt], ["Interpretación", "Los puntos recreativos acompañan la práctica y no constituyen una evaluación de ciudadanía."]],
  };
}
