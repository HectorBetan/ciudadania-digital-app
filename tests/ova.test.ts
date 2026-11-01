import { describe, expect, it } from "vitest";
import { ovaMission, ovaMissions } from "@/lib/ova/catalog";
import { emptyMission, initialOvaProgress, validateOvaProgress } from "@/lib/ova/progress";
import { ovaAssets } from "@/lib/ova/assets";

describe("Guardianes Digitales source and progression", () => {
  it("normalizes six missions, 42 moments and their real branches from V5", () => {
    expect(ovaMissions).toHaveLength(6);
    expect(ovaMissions.flatMap(m => m.moments)).toHaveLength(42);
    for (const m of ovaMissions) {
      expect(m.moments.map(x => x.minutes)).toEqual([5, 8, 5, 12, 15, 10, 5]);
      expect(m.choices.length).toBeGreaterThanOrEqual(3);
      expect(new Set(m.choices.map(c => c.consequence)).size).toBe(m.choices.length);
      expect(m.steps.length).toBeGreaterThanOrEqual(4);
      expect(m.dilemma.length).toBeGreaterThan(100);
      expect(m.imageId).toBe(`${m.id.toLowerCase()}_scene_start`);
    }
    expect(Object.keys(ovaAssets)).toHaveLength(132);
    expect(ovaAssets.global_mapa.currentUrl).toBe("/ova/assets/global/global_mapa.webp");
    expect(ovaAssets.global_mascota.currentUrl).toBe("/ova/assets/global/global_mascota.webp");
  });
  it("requires previous missions and complete evidence before completion", () => {
    expect(validateOvaProgress(initialOvaProgress())).toEqual(initialOvaProgress());
    expect(() => validateOvaProgress({ missionId: "S02", missions: {} })).toThrow();
    expect(() => validateOvaProgress({ missionId: "S01", missions: { S01: { ...emptyMission(), completed: true } } })).toThrow();
    const m = ovaMission("S01");
    const completed = { ...emptyMission(), moment: 7, initialChoice: m.choices[0].id, initialReason: "Porque afecta a otras personas.",
      routeAnswers: m.steps.map(step => step.label), miniGame: ["No hay permiso claro", "Necesito preguntar", "Hay permiso claro"], creation: "Pedir ayuda y cuidar la imagen.", finalChoice: m.choices[1].id,
      finalReason: "Ahora conozco una consecuencia adicional.", exit: "Pausar y preguntar.", completed: true };
    expect(validateOvaProgress({ missionId: "S02", missions: { S01: completed } }).missionId).toBe("S02");
    expect(() => validateOvaProgress({ missionId: "S02", missions: { S01: { ...completed, initialChoice: "inventado" } } })).toThrow();
    expect(validateOvaProgress({ missionId: "S01", missions: { S01: { ...emptyMission(), moment: 4, routeAnswers: ["", "Una idea"], miniGame: ["", "Necesito preguntar"] } } }).missions.S01.miniGame[1]).toBe("Necesito preguntar");
    expect(() => validateOvaProgress({ missionId: "S02", missions: { S01: { ...completed, miniGame: ["", "Necesito preguntar", "Hay permiso claro"] } } })).toThrow();
  });
});
