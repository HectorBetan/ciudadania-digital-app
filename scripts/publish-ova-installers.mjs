import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Preparation is local by default. Publication requires the explicit --publish flag.
const root = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const version = option("--version", JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version);
const repository = option("--repository", "HectorBetan/guardianes-digitales-descargas");
if (!/^\d+\.\d+\.\d+$/.test(version) || !/^[\w-]+\/[\w.-]+$/.test(repository)) throw new Error("Versión o repositorio de distribución no válidos.");
const tag = `v${version}`;
const releaseRoot = path.join(root, "dist/guardianes-demo", version);
const preparation = path.join(releaseRoot, "publication");
const files = [];
const manifest = {};

async function digest(file) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest("hex");
}

for (const [key, platform, label] of [["windows", "windows-x64", "Windows"], ["android", "android-debug", "Android"]]) {
  const directory = path.join(releaseRoot, platform);
  const info = JSON.parse(readFileSync(path.join(directory, "build-info.json"), "utf8"));
  const extension = key === "windows" ? "exe" : "apk";
  const name = `Guardianes-Digitales-${version}-${platform}.${extension}`;
  const file = path.join(directory, name);
  if (info.version !== version || info.platform !== platform || info.file !== name || !existsSync(file)) throw new Error(`Falta el instalador esperado de ${label}.`);
  if (!/^[a-f0-9]{64}$/.test(info.sha256) || statSync(file).size !== info.bytes || await digest(file) !== info.sha256) throw new Error(`El instalador de ${label} no coincide con su verificación.`);
  files.push({ path: file, name, bytes: info.bytes, sha256: info.sha256, webVersion: info.webVersion });
  manifest[key] = { platform: label, url: `https://github.com/${repository}/releases/download/${tag}/${name}`, version, size: `${(info.bytes / 1_000_000).toFixed(1)} MB`, sha256: info.sha256 };
}
if (files[0].webVersion !== files[1].webVersion) throw new Error("Los instaladores no contienen la misma versión del OVA.");
mkdirSync(preparation, { recursive: true });
const notes = `Guardianes Digitales · Cada decisión cuenta — ${version}\n\nDemostración educativa de Ciudad Conecta con las seis misiones, recursos complementarios, autores y visita pedagógica de Mauricio. No incluye datos ni instrumentos de investigación.\n\nWindows x64: instalador sin firma de editor, con el componente WebView2 para instalación sin conexión. Android: APK con la firma debug ya aceptada por el equipo; no es una distribución de Google Play.\n\nLas actividades externas y las descargas requieren internet. El uso sin conexión corresponde a los recursos incluidos en la aplicación. Recomendamos computador o tableta.\n\nDiseñado y desarrollado por Héctor Hernán Betancourt Ramírez y Paula Andrea Restrepo Castro.\nMaestría en Pedagogía para la Era Digital · Universidad Libre, Seccional Bogotá.\n`;
writeFileSync(path.join(preparation, "release-notes.md"), notes);
writeFileSync(path.join(preparation, "downloads.json"), JSON.stringify(manifest, null, 2) + "\n");
const checksums = files.map(file => `${file.sha256}  ${file.name}`).join("\n") + "\n";
writeFileSync(path.join(preparation, "SHA256SUMS.txt"), checksums);
console.log(`Verificados ambos instaladores ${version}; recursos ${files[0].webVersion}.`);
console.log(`Preparación local: ${preparation}`);
if (!args.includes("--publish")) {
  console.log("No se ha publicado ni cambiado la configuración de descargas. Revisa release-notes.md y downloads.json antes de publicar.");
  process.exit(0);
}

let token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!token) {
  const credential = spawnSync("git", ["credential", "fill"], { cwd: root, input: "protocol=https\nhost=github.com\n\n", encoding: "utf8", windowsHide: true, timeout: 30000, env: { ...process.env, GCM_INTERACTIVE: "Never", GIT_TERMINAL_PROMPT: "0" } });
  token = credential.stdout?.split(/\r?\n/).find(line => line.startsWith("password="))?.slice(9);
}
if (!token) throw new Error("No hay una sesión GitHub disponible. Inicia sesión en GitHub con Git Credential Manager o configura GH_TOKEN en tu terminal, sin guardarlo en el proyecto.");
const apiRoot = "https://api.github.com";
async function api(endpoint, method = "GET", data) {
  const response = await fetch(apiRoot + endpoint, { method, headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json", "X-GitHub-Api-Version": "2022-11-28" }, body: data === undefined ? undefined : JSON.stringify(data), signal: AbortSignal.timeout(60000) });
  if (response.status === 404 && method === "GET") return null;
  if (!response.ok) throw new Error(`GitHub respondió ${response.status} al ${method} ${endpoint}. No se mostraron credenciales.`);
  return response.status === 204 ? null : response.json();
}
const [owner, repoName] = repository.split("/");
let repo = await api(`/repos/${repository}`);
if (!repo) {
  if (!args.includes("--create-repository")) throw new Error("El repositorio de descargas no existe. Para crearlo públicamente usa también --create-repository, con autorización del propietario.");
  const user = await api("/user");
  if (user.login.toLowerCase() !== owner.toLowerCase()) throw new Error("Solo se puede crear el repositorio de distribución en la cuenta autenticada.");
  repo = await api("/user/repos", "POST", { name: repoName, description: "Instaladores de Guardianes Digitales · Cada decisión cuenta. Sin código ni datos de investigación.", private: false, auto_init: true, has_issues: false, has_wiki: false, has_projects: false });
  console.log(`Repositorio público de instaladores creado: ${repo.html_url}`);
}
if (repo.private) throw new Error("El repositorio de destino es privado. No se cambia su visibilidad ni se publican enlaces que exijan iniciar sesión.");
let release = await api(`/repos/${repository}/releases/tags/${tag}`);
if (!release) {
  const releases = await api(`/repos/${repository}/releases?per_page=100`);
  release = releases?.find(item => item.tag_name === tag);
}
if (!release) release = await api(`/repos/${repository}/releases`, "POST", { tag_name: tag, target_commitish: repo.default_branch, name: `Guardianes Digitales ${version}`, body: notes, draft: true, prerelease: false });
const assets = await api(`/repos/${repository}/releases/${release.id}/assets?per_page=100`);
for (const file of [...files, { path: path.join(preparation, "SHA256SUMS.txt"), name: "SHA256SUMS.txt", bytes: Buffer.byteLength(checksums), sha256: createHash("sha256").update(checksums).digest("hex") }]) {
  let asset = assets.find(item => item.name === file.name);
  if (asset) {
    if (asset.size !== file.bytes || (asset.digest && asset.digest !== `sha256:${file.sha256}`)) throw new Error(`Ya existe otro archivo con el nombre ${file.name}; no se sustituye una versión publicada.`);
  } else {
    const upload = new URL(release.upload_url.split("{")[0]);
    if (upload.protocol !== "https:" || upload.hostname !== "uploads.github.com") throw new Error("Destino de carga GitHub inesperado.");
    upload.searchParams.set("name", file.name);
    console.log(`Subiendo ${file.name} (${(file.bytes / 1_000_000).toFixed(1)} MB)…`);
    const response = await fetch(upload, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/octet-stream", "Content-Length": String(file.bytes), Accept: "application/vnd.github+json" }, body: createReadStream(file.path), duplex: "half", signal: AbortSignal.timeout(900000) });
    if (!response.ok) throw new Error(`No se pudo subir ${file.name}: HTTP ${response.status}. El borrador permite reanudar sin sustituir archivos.`);
    asset = await response.json();
    if (asset.size !== file.bytes || (asset.digest && asset.digest !== `sha256:${file.sha256}`)) throw new Error(`GitHub no confirmó la integridad de ${file.name}.`);
  }
}
if (release.draft) release = await api(`/repos/${repository}/releases/${release.id}`, "PATCH", { draft: false });
for (const [index, file] of files.entries()) {
  const url = Object.values(manifest)[index].url;
  console.log(`Comprobando descarga pública sin iniciar sesión: ${file.name}…`);
  const response = await fetch(url, { signal: AbortSignal.timeout(600000) });
  if (!response.ok || !response.body) throw new Error(`Descarga pública de ${file.name} no disponible: HTTP ${response.status}. No se activaron enlaces.`);
  let bytes = 0;
  const hash = createHash("sha256");
  for await (const chunk of response.body) { bytes += chunk.length; hash.update(chunk); }
  if (bytes !== file.bytes || hash.digest("hex") !== file.sha256) throw new Error(`La descarga pública de ${file.name} no coincide. No se activaron enlaces.`);
}
writeFileSync(path.join(root, "src/lib/ova/native-downloads.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Publicación y descargas verificadas: ${release.html_url}`);
console.log("Configuración conectada en src/lib/ova/native-downloads.json. Revisa los cambios y publica el portal con tu push habitual.");
