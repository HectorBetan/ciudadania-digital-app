import { describe, expect, it } from "vitest";
import { ovaMission } from "../src/lib/ova/catalog";
import { ovaGames } from "../src/lib/ova/games";
import { bitSupport } from "../src/lib/ova/bitSupport";
import { emptyMission, emptyWorkshop } from "../src/lib/ova/progress";

describe("Bit follows the child's actual place in the adventure", () => {
  it("points to unfinished 4P cards, then to the reflection", () => {
    const mission = ovaMission("S01");
    const entry = { ...emptyMission(), moment: 4, workshop: emptyWorkshop() };
    expect(bitSupport(mission, entry).context).toContain("0 de 4 tarjetas");
    expect(bitSupport(mission, entry).action).toContain("Pausa");
    expect(bitSupport(mission, entry).target).toBe("#workshop-path-0");
    entry.workshop.inspected = ["0"];
    expect(bitSupport(mission, entry).target).toBe("#workshop-path-1");
    entry.workshop.inspected = ["0", "1", "2", "3"];
    expect(bitSupport(mission, entry).action).toContain("Explica el orden");
    expect(bitSupport(mission, entry).target).toBe("#workshop-reason");
  });

  it("changes a card clue after a choice and gives a distinct route example", () => {
    const mission = ovaMission("S02");
    const entry = { ...emptyMission(), moment: 4, workshop: { ...emptyWorkshop(), confirmed: true }, activityIndex: 0 };
    const before = bitSupport(mission, entry);
    expect(before.context).toContain("Tarjeta 1");
    entry.miniGame = [ovaGames.S02.cards[0].answer === ovaGames.S02.options[0] ? ovaGames.S02.options[1] : ovaGames.S02.options[0]];
    const after = bitSupport(mission, entry);
    expect(after.key).not.toBe(before.key);
    expect(after.clue).toContain(ovaGames.S02.cards[0].feedback);
    entry.activityIndex = ovaGames.S02.cards.length;
    const route = bitSupport(mission, entry);
    expect(route.context).toContain(mission.steps[0].label);
    expect(route.example).toContain("audio");
  });

  it("responds to an initial decision and to a revised final decision", () => {
    const mission = ovaMission("S04");
    const entry = { ...emptyMission(), moment: 2 };
    expect(bitSupport(mission, entry).target).toContain("initial-choice");
    entry.initialChoice = mission.choices[0].id;
    expect(bitSupport(mission, entry).clue).toContain(mission.choices[0].consequence);
    entry.moment = 6;
    entry.finalChoice = mission.choices[1].id;
    expect(bitSupport(mission, entry).example).toContain(mission.choices[1].label);
  });
});
