import { describe, it, expect } from "vitest";
import { mauricioStops, readVisitMemory } from "../src/lib/ova/mauricioVisit";

describe("separate local teacher visit memory", () => {
  it("retains only a known station and navigation preference", () => {
    expect(readVisitMemory({ version: 2, stop: "decision", mode: "paused", name: "ignored", answers: [1] })).toEqual({ version: 2, stop: "decision", mode: "paused" });
  });
  it.each([null, {}, { version: 1, stop: "decision", mode: "paused" }, { version: 2, stop: "unknown", mode: "paused" }, { version: 2, stop: "map", mode: "admin" }])("ignores corrupt or obsolete navigation state %j", value => {
    expect(readVisitMemory(value)).toBeNull();
  });
  it("uses unique station identifiers and actual mission moments", () => {
    expect(new Set(mauricioStops.map(item => item.id)).size).toBe(mauricioStops.length);
    for (const stop of mauricioStops.filter(item => item.screen === "mission")) {
      expect(stop.missionId).toBe("S01"); expect(stop.moment).toBeGreaterThanOrEqual(1); expect(stop.moment).toBeLessThanOrEqual(7);
    }
  });
});
