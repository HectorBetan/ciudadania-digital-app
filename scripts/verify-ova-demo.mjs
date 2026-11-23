import { readFile, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = path.join(root, "apps/guardianes-demo/out");
async function files(directory) {
  return (await Promise.all((await readdir(directory, { withFileTypes: true })).map(item => item.isDirectory() ? files(path.join(directory, item.name)) : [path.join(directory, item.name)]))).flat();
}
await stat(path.join(out, "index.html"));
const output = await files(out);
const forbidden = [/firebase-admin/, /\/api\/ova\//, /-----BEGIN (?:RSA )?PRIVATE KEY-----/, /PARTICIPATION_SECRET/, /FIREBASE_ADMIN_PRIVATE_KEY/];
for (const file of output) {
  if (/(?:^|[\\/])(?:\.env[^\\/]*|server\.js)$/.test(file)) throw new Error("Unexpected server/environment artifact");
  if (!/\.(?:js|html|json|txt)$/.test(file)) continue;
  const content = await readFile(file, "utf8");
  if (forbidden.some(pattern => pattern.test(content))) throw new Error(`Research/server dependency in ${path.relative(out, file)}`);
}
const source = await files(path.join(root, "public/ova"));
for (const file of source) {
  const relative = path.relative(path.join(root, "public"), file);
  const digest = data => createHash("sha256").update(data).digest("hex");
  if (digest(await readFile(file)) !== digest(await readFile(path.join(out, relative)))) throw new Error(`Resource mismatch: ${relative}`);
}
for (let number = 1; number <= 6; number++) for (const kind of ["caso", "lectura"]) {
  const id = `S${String(number).padStart(2, "0")}`;
  const relative = `ova/materiales/${id.toLowerCase()}-${kind}.pdf`;
  const bytes = await readFile(path.join(out, relative));
  if (bytes.subarray(0, 5).toString() !== "%PDF-") throw new Error(`PDF inválido: ${relative}`);
  const pdf = await PDFDocument.load(bytes);
  if (pdf.getPageCount() < 1 || pdf.getPageCount() > 2 || !pdf.getTitle()?.includes(id)) throw new Error(`PDF incompleto: ${relative}`);
  if (kind === "lectura" && !pdf.getSubject()?.includes("opcional")) throw new Error(`Lectura sin marca opcional: ${relative}`);
}
console.log(`Static output verified: ${source.length} identical OVA resources; ${output.length} output files; no research API or privileged server markers.`);
