import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

const root = process.cwd();
const master = JSON.parse(await readFile(path.join(root, "docs/GUARDIANES_DIGITALES_CODEX_JUEGO_OVA/OVA_MAESTRO_6_SESIONES_DUA_ADDIE_V5.json"), "utf8"));
const materials = JSON.parse(await readFile(path.join(root, "src/lib/ova/missionMaterials.json"), "utf8"));
const fontBytes = await readFile(path.join(root, "public/ova/fonts/NotoSans-Regular.ttf"));
const out = path.join(root, "public/ova/materiales");
await mkdir(out, { recursive: true });

const navy = rgb(0.075, 0.19, 0.29);
const teal = rgb(0.16, 0.4, 0.42);
const gold = rgb(0.78, 0.52, 0.17);
const ink = rgb(0.13, 0.21, 0.28);
const muted = rgb(0.34, 0.4, 0.43);
const W = 612, H = 792, margin = 48, width = W - margin * 2;

async function makePdf(mission, data, kind) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(fontBytes, { subset: true });
  const title = kind === "caso" ? data.caseTitle : data.readingTitle;
  pdf.setTitle(`${mission.id} · ${title} · Guardianes Digitales`);
  pdf.setAuthor("Guardianes Digitales · Héctor Betancourt y Paula Restrepo");
  pdf.setSubject(kind === "caso" ? "Caso narrativo de la misión" : "Lectura complementaria opcional de la misión");
  let page, y;
  const newPage = () => {
    page = pdf.addPage([W, H]); y = H - 152;
    page.drawRectangle({ x: 0, y: H - 117, width: W, height: 117, color: navy });
    page.drawRectangle({ x: margin, y: H - 126, width: 50, height: 5, color: gold });
    page.drawText("GUARDIANES DIGITALES", { x: margin, y: H - 37, font, size: 10, color: rgb(1, 1, 1) });
    page.drawText(`${mission.id}  ·  ${kind === "caso" ? "EL CASO DE LA MISIÓN" : "LECTURA COMPLEMENTARIA"}`, { x: margin, y: H - 58, font, size: 9, color: rgb(0.88, 0.94, 0.91) });
    drawLines(title, 18, 23, rgb(1, 1, 1), H - 82, W - margin * 2, true);
  };
  const wrap = (text, size, maxWidth) => {
    const lines = []; let current = "";
    for (const word of text.split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) current = candidate;
      else { if (current) lines.push(current); current = word; }
    }
    if (current) lines.push(current);
    return lines;
  };
  function drawLines(text, size, lineHeight, color = ink, startY = y, maxWidth = width, titleInHeader = false) {
    const lines = wrap(text, size, maxWidth);
    if (!titleInHeader && startY - lines.length * lineHeight < 75) { newPage(); startY = y; }
    lines.forEach((line, i) => page.drawText(line, { x: margin, y: startY - i * lineHeight, font, size, color }));
    if (!titleInHeader) y = startY - lines.length * lineHeight - 6;
  }
  const heading = text => { if (y < 125) newPage(); y -= 9; drawLines(text, 12.5, 18, teal); };
  const paragraph = text => { drawLines(text, 10.5, 16.5); y -= 6; };
  const small = text => { drawLines(text, 9, 14, muted); y -= 6; };
  newPage();
  small(mission.titulo_original);
  if (kind === "lectura") {
    page.drawRectangle({ x: margin, y: y - 32, width, height: 43, color: rgb(0.97, 0.94, 0.84) });
    drawLines("LECTURA OPCIONAL · Amplía la misión. No es obligatoria para completarla.", 9.5, 15, navy, y - 7, width - 16);
    y -= 19;
    heading("Conexión con la misión"); paragraph(data.connection);
    for (const section of data.sections) { heading(section.title); paragraph(section.text); }
    heading("Para recordar");
    for (const item of data.remember) paragraph(`•  ${item}`);
    heading("Pregunta para conversar"); paragraph(data.question);
  } else {
    small("Este documento recupera la situación de partida. No incluye soluciones ni respuestas a los desafíos.");
    heading("Personajes"); paragraph(data.characters);
    heading("La situación"); paragraph(mission.dilema_original.texto);
    heading("Para pensar"); paragraph("¿Qué información necesitas tener presente antes de tomar tu decisión? ¿A quién podría afectar lo que ocurra después?");
  }
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    p.drawLine({ start: { x: margin, y: 53 }, end: { x: W - margin, y: 53 }, thickness: 0.7, color: gold });
    p.drawText("Guardianes Digitales · Ciudad Conecta", { x: margin, y: 38, font, size: 8, color: muted });
    p.drawText(`${i + 1} / ${pages.length}`, { x: W - margin - 30, y: 38, font, size: 8, color: muted });
  });
  if (pages.length > 2) throw new Error(`${mission.id} ${kind}: ${pages.length} páginas; revisar contenido`);
  const name = `${mission.id.toLowerCase()}-${kind}.pdf`;
  await writeFile(path.join(out, name), await pdf.save());
  console.log(`${name}: ${pages.length} página(s)`);
}

for (const mission of master.sesiones) {
  const data = materials[mission.id];
  if (!data || !data.sections?.length || !mission.dilema_original?.texto) throw new Error(`Contenido incompleto: ${mission.id}`);
  await makePdf(mission, data, "caso");
  await makePdf(mission, data, "lectura");
}
