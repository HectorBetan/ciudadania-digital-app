import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const out = path.join(root, "apps/guardianes-demo/out");
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? walk(path.join(dir, e.name)) : path.join(dir, e.name)))).flat();
}
const resources = [];
for (const file of (await walk(out)).sort()) {
  const relative = path.relative(out, file).replaceAll("\\", "/");
  if (["sw.js", "offline-inventory.json"].includes(relative)) continue;
  const bytes = await readFile(file);
  resources.push({ url: relative === "index.html" ? "/" : "/" + relative, size: bytes.length, hash: createHash("sha256").update(bytes).digest("hex") });
}
const version = createHash("sha256").update(JSON.stringify(resources)).digest("hex").slice(0, 20);
const inventory = { version, resources, bytes: resources.reduce((n, r) => n + r.size, 0) };
await writeFile(path.join(out, "offline-inventory.json"), JSON.stringify(inventory, null, 2));
const template = await readFile(path.join(root, "scripts/ova-service-worker.js"), "utf8");
await writeFile(path.join(out, "sw.js"), `const INVENTORY = ${JSON.stringify(inventory)};\n${template}`);
console.log(`Offline inventory ${version}: ${resources.length} resources, ${inventory.bytes} bytes`);
