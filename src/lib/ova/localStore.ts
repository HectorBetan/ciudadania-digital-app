import { newGameSave, parseGameSave, type GameSave } from "./gameState";

const DEMO_KEY = "ova-demo-v7";
const encode = (b: Uint8Array) => {
  // A queue of six complete checkpoints can exceed the engine's argument limit.
  let binary = "";
  for (let i = 0; i < b.length; i += 8192) binary += String.fromCharCode(...b.subarray(i, i + 8192));
  return btoa(binary);
};
const decode = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function readDemo(): GameSave {
  const raw = localStorage.getItem(DEMO_KEY) ?? localStorage.getItem("ova-demo-v2") ?? sessionStorage.getItem("ova-demo-v1");
  if (!raw) return newGameSave();
  try { return parseGameSave(JSON.parse(raw)); }
  catch (error) { localStorage.setItem(`${DEMO_KEY}:unreadable`, raw); throw error; }
}
export function writeDemo(save: GameSave) { localStorage.setItem(DEMO_KEY, JSON.stringify(save)); }
export function clearDemo() { for (const key of [DEMO_KEY, `${DEMO_KEY}:unreadable`, "ova-demo-v2"]) localStorage.removeItem(key); sessionStorage.removeItem("ova-demo-v1"); }
export async function privateStore(code: string, secret: string) {
  if (!/^[A-F0-9]{24}$/.test(secret)) throw new Error("Escribe los seis grupos del código privado.");
  if (!crypto.subtle) throw new Error("Este navegador necesita una conexión HTTPS para proteger el avance local.");
  // The recovery code has 96 random bits; it is never stored alongside the ciphertext.
  const bytes = new TextEncoder().encode(`guardianes-v7|${code}|${secret}`);
  const material = await crypto.subtle.digest("SHA-256", bytes);
  const key = await crypto.subtle.importKey("raw", material, "AES-GCM", false, ["encrypt", "decrypt"]);
  const index = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`index|${code}|${secret}`))), n => n.toString(16).padStart(2, "0")).join("");
  const storageKey = `ova-private-v7:${code}:${index}`;
  const aad = new TextEncoder().encode(storageKey);
  let writes = Promise.resolve();
  return {
    async read(): Promise<GameSave | null> {
      const raw = localStorage.getItem(storageKey); if (!raw) return null;
      const payload = JSON.parse(raw);
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: decode(payload.iv), additionalData: aad }, key, decode(payload.data));
      return parseGameSave(JSON.parse(new TextDecoder().decode(plain)));
    },
    write(save: GameSave): Promise<void> {
      const serialized = JSON.stringify(save);
      const next = writes.catch(() => {}).then(async () => {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad }, key, new TextEncoder().encode(serialized));
        localStorage.setItem(storageKey, JSON.stringify({ version: 7, iv: encode(iv), data: encode(new Uint8Array(encrypted)) }));
      });
      writes = next; return next;
    },
    backup() { const raw = localStorage.getItem(storageKey); if (raw) localStorage.setItem(`${storageKey}:conflict`, raw); },
    async clear() { await writes.catch(() => {}); localStorage.removeItem(storageKey); localStorage.removeItem(`${storageKey}:conflict`); },
  };
}
export type PrivateStore = Awaited<ReturnType<typeof privateStore>>;
