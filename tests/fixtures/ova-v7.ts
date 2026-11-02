import { ovaMissions } from "../../src/lib/ova/catalog";
import { ovaGames } from "../../src/lib/ova/games";
import { workshops, mechanics } from "../../src/lib/ova/workshops";
import { emptyMission, type OvaProgress } from "../../src/lib/ova/progress";
export function completedProgress(count: number): OvaProgress {
  return { missionId: ovaMissions[Math.min(count, 5)].id, voicePreference: "none", missions: Object.fromEntries(ovaMissions.slice(0, count).map(m => {
    const order = (workshops[m.id].cards ?? m.steps).map((_, i) => String(i));
    return [m.id, { ...emptyMission(), moment: 7, completed: true, voice: "none", initialChoice: m.choices[0].id, initialReason: "Escucharía a las personas.", routeAnswers: m.steps.map(s => s.label), miniGame: ovaGames[m.id].cards.map(c => c.answer), creation: "Cuidar sin compartir datos personales.", finalChoice: m.choices[1].id, finalReason: "Consideré las consecuencias.", exit: "Pausar antes de decidir.", workshop: { order, inspected: order, reason: "Una propuesta propia para acompañar.", confirmed: true, mechanic: mechanics[m.id], ...(['S02', 'S04'].includes(m.id) ? { links: Object.fromEntries(order.map(id => [id, "0"])) } : {}), ...(m.id === "S06" ? { allocations: { "0": 3 } } : {}) } }];
  })) };
}
