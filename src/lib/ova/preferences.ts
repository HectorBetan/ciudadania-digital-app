export type VisualMode = "normal" | "contrast" | "calm";
export type GameSettings = { largeText: boolean; contrast: boolean; lowMotion: boolean; effects: boolean; visualMode: VisualMode };
export const defaultSettings: GameSettings = { largeText: false, contrast: false, lowMotion: false, effects: false, visualMode: "normal" };
export function readSettings(value: unknown): GameSettings {
  const saved = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const mode = saved.visualMode === "calm" ? "calm" : saved.visualMode === "contrast" || saved.contrast === true ? "contrast" : "normal";
  return { largeText: saved.largeText === true, contrast: mode === "contrast", lowMotion: saved.lowMotion === true, effects: saved.effects === true, visualMode: mode };
}
// This local-only profile is deliberately separate from GameSave and classroom checkpoints.
export const DEMO_PROFILE_KEY = "ova-demo-player-v14";
export function demoName(value: unknown): string {
  if (typeof value !== "string") return "";
  return Array.from(value.normalize("NFC").replace(/[\p{Cc}\p{Cf}<>]/gu, "").replace(/\s+/g, " ").trim()).slice(0, 32).join("");
}
