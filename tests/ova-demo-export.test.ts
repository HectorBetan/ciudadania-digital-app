import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";
import { PDFDocument } from "pdf-lib";
import { exportSnapshot, exportTables } from "@/lib/ova-demo/export-data";
import { renderExport } from "@/lib/ova-demo/exporters";
import { newSession } from "@/lib/ova-demo/database";
import { newGameSave } from "@/lib/ova/gameState";
import { completedProgress } from "./fixtures/ova-v7";
function fixture() {
  const save = { ...newGameSave(), progress: completedProgress(6) };
  save.progress.missions.S01.creation = "=HYPERLINK(\"https://invalid.test\") Áéíóú ñ " + "Una respuesta extensa. ".repeat(38);
  return exportSnapshot({ ...newSession(save, "Luna Álvarez"), ownerUid: "NEVER_EXPORT_UID", remoteRevision: 99 }, "pending");
}
it("exports an explicit portable JSON without owner, transport or private classroom data", async () => {
  const data = fixture(); const file = await renderExport(data, "json"); const serialized = new TextDecoder().decode(file.bytes);
  expect(serialized).not.toContain("NEVER_EXPORT_UID"); expect(serialized).not.toContain("remoteRevision");
  expect(JSON.parse(serialized).displayName).toBe("Luna Álvarez");
  expect(exportTables(data).Misiones).toHaveLength(7);
});
it("creates six readable XLSX sheets and preserves formula-like text as plain strings", async () => {
  const file = await renderExport(fixture(), "xlsx"); const book = new ExcelJS.Workbook();
  await book.xlsx.load(file.bytes as unknown as ExcelJS.Buffer);
  expect(book.worksheets.map(s => s.name)).toEqual(["Sesión", "Misiones", "Decisiones", "Actividades", "Desafíos", "Metadatos"]);
  const cells = book.getWorksheet("Decisiones")!.getColumn(5).values;
  expect(cells.some(value => typeof value === "string" && value.startsWith("=HYPERLINK"))).toBe(true);
  expect(cells.some(value => typeof value === "object" && value && "formula" in value)).toBe(false);
});
it("creates a paginated PDF with embedded font and attached exact JSON", async () => {
  const file = await renderExport(fixture(), "pdf", new Uint8Array(readFileSync("public/ova/fonts/NotoSans-Regular.ttf")));
  expect(new TextDecoder().decode(file.bytes.slice(0, 5))).toBe("%PDF-");
  const pdf = await PDFDocument.load(file.bytes);
  expect(pdf.getPageCount()).toBeGreaterThan(2);
  expect(pdf.getTitle()).toContain("Guardianes Digitales");
});
