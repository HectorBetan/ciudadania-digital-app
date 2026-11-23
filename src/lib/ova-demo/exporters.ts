import { exportTables, type DemoExport } from "./export-data";
export type ExportFormat = "json" | "xlsx" | "pdf";
export interface ExportFile { bytes: Uint8Array; filename: string; mimeType: string }
export async function renderExport(data: DemoExport, format: ExportFormat, fontBytes?: Uint8Array): Promise<ExportFile> {
  const filename = `Guardianes-${data.session.id}.${format}`;
  const json = JSON.stringify(data, null, 2);
  if (format === "json") return { bytes: new TextEncoder().encode(json), filename, mimeType: "application/json" };
  const tables = exportTables(data);
  if (format === "xlsx") {
    const { default: ExcelJS } = await import("exceljs");
    const book = new ExcelJS.Workbook(); book.creator = "Guardianes Digitales";
    for (const [name, rows] of Object.entries(tables)) {
      const sheet = book.addWorksheet(name); sheet.addRows(rows);
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF163E50" } };
      sheet.views = [{ state: "frozen", ySplit: 1 }];
      sheet.columns.forEach(column => { column.width = 32; column.alignment = { wrapText: true, vertical: "top" }; });
    }
    return { bytes: new Uint8Array(await book.xlsx.writeBuffer()), filename, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
  }
  const [{ PDFDocument, rgb }, { default: fontkit }] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit")]);
  const pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
  if (!fontBytes) { const response = await fetch("/ova/fonts/NotoSans-Regular.ttf"); if (!response.ok) throw new Error("La fuente PDF no está disponible. Prepara los recursos o exporta JSON."); fontBytes = new Uint8Array(await response.arrayBuffer()); }
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const supported = new Set(font.getCharacterSet());
  const printable = (text: string) => Array.from(text).map(char => supported.has(char.codePointAt(0)!) ? char : char === "\n" || char === "\r" ? " " : `[U+${char.codePointAt(0)!.toString(16).toUpperCase()}]`).join("");
  let page = pdf.addPage([595, 842]); let y = 795;
  const line = (text: string, size = 10) => {
    if (y < 55) { page = pdf.addPage([595, 842]); y = 795; }
    page.drawText(text, { x: 42, y, size, font, color: rgb(0.08, 0.18, 0.23) }); y -= size + 6;
  };
  function paragraph(raw: string, size = 10) {
    let text = "";
    for (const char of printable(raw)) {
      if (font.widthOfTextAtSize(text + char, size) > 510) { line(text, size); text = ""; }
      text += char;
    }
    if (text) line(text, size);
  }
  paragraph("Guardianes Digitales — Mi aventura", 18);
  paragraph(`Nombre de juego: ${data.displayName}`); paragraph(`Sesión: ${data.session.id}`);
  paragraph("Demostración: conserva tus respuestas y puntos recreativos; no es una evaluación de investigación.");
  paragraph("El PDF incluye el respaldo JSON adjunto con los textos originales. Los caracteres sin glifo se identifican por su código Unicode.");
  for (const [title, rows] of Object.entries(tables)) {
    y -= 10; paragraph(title, 14);
    const headers = rows[0];
    for (const row of rows.slice(1)) {
      for (let index = 0; index < row.length; index++) {
        if (headers[index] === "Sesión" || headers[index] === "ID") continue;
        paragraph(`${headers[index]}: ${String(row[index]) || "Sin respuesta"}`);
      }
      y -= 8;
    }
  }
  pdf.getPages().forEach((p, index) => p.drawText(`${index + 1} / ${pdf.getPageCount()}`, { x: 510, y: 25, font, size: 9 }));
  pdf.setTitle("Guardianes Digitales — Mi aventura");
  await pdf.attach(new TextEncoder().encode(json), `Guardianes-${data.session.id}.json`, { mimeType: "application/json", description: "Respaldo completo de la demostración" });
  return { bytes: await pdf.save(), filename, mimeType: "application/pdf" };
}
