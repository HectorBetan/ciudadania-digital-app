import { describe, expect, it } from "vitest";
import { demoName, readSettings } from "../src/lib/ova/preferences";
import { studentNotebookFiles } from "../src/lib/ova/studentNotebooks";
import { ovaMissions } from "../src/lib/ova/catalog";
describe("V14 local profile and public student materials", () => {
  it("normalizes and limits local names without control characters or markup", () => {
    expect(demoName("  Lu\u0000na\u202e  Digital <> ")).toBe("Luna Digital");
    expect(Array.from(demoName("🌻".repeat(50)))).toHaveLength(32);
    expect(demoName(null)).toBe("");
  });
  it("migrates old accessibility settings and preserves one explicit visual mode", () => {
    expect(readSettings({ contrast: true, lowMotion: true })).toMatchObject({ visualMode: "contrast", contrast: true, lowMotion: true });
    expect(readSettings({ visualMode: "calm", contrast: true })).toMatchObject({ visualMode: "calm", contrast: false });
    expect(readSettings({ visualMode: "unknown" }).visualMode).toBe("normal");
  });
  it("exports exactly six student notebooks with all 42 moments and no consequences", () => {
    const files = studentNotebookFiles(); expect(files).toHaveLength(6);
    files.forEach((f, i) => {
      const html = new TextDecoder().decode(f.data);
      expect(html.match(/<section>/g)).toHaveLength(8);
      for (const choice of ovaMissions[i].choices) expect(html).not.toContain(choice.consequence);
      expect(html).not.toContain("registro_docente"); expect(html).not.toContain("recoveryCode");
    });
  });
});
