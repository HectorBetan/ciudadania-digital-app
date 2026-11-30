import type { GameSave } from "./gameState";

/** Current storage boundary. Phase 1 preserves the existing synchronous keys/schema. */
export interface DemoSaveStore {
  read(): GameSave | Promise<GameSave>;
  write(save: GameSave): void | Promise<void>;
  clear(): void | Promise<void>;
  readName(): string | Promise<string>;
  writeName(name: string): void | Promise<void>;
  clearName(): void | Promise<void>;
  archivesOnReset?: boolean;
  selectName?(name: string): Promise<GameSave>;
}

export type OvaRequest = <T>(data: unknown) => Promise<T>;
export type OvaRuntime =
  | { kind: "demo"; store: DemoSaveStore }
  | { kind: "standalone"; store: DemoSaveStore }
  | { kind: "classroom"; code: string; request: OvaRequest };
