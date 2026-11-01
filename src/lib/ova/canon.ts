// Editorial mapping approved by Fase 00. Source/research documents stay intact.
export const guardianNames: Record<string, string> = { Valentina: "Luna", Sofía: "Iris", Valeria: "Zoe", Chispa: "Bit" };
export function playableText(text: string): string {
  return text.replace(/\b(Valentina|Sofía|Valeria|Chispa)\b/g, name => guardianNames[name]);
}
