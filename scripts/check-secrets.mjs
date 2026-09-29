import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Report locations only. Never echo the matching credential or file contents.
export function inspectSecrets(source, file) {
  const findings = [];
  const privateKey = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----([\s\S]*?)-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g;
  for (const match of source.matchAll(privateKey)) {
    // Short, deliberately invalid PEM strings in configuration tests are not credentials.
    const body = match[1].replace(/\\[nr]|\s/g, "");
    if (body.length >= 80 && /^[A-Za-z0-9+/=]+$/.test(body)) findings.push({ file, line: source.slice(0, match.index).split("\n").length, kind: "private-key" });
  }
  if (/(?:^|\/)\.env(?:\.|$)/.test(file)) {
    source.split(/\r?\n/).forEach((line, index) => {
      const match = /^\s*(?:export\s+)?PARTICIPATION_SECRET\s*=\s*(.*)$/.exec(line);
      if (match && match[1].replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "").trim()) findings.push({ file, line: index + 1, kind: "participation-secret" });
    });
  }
  return findings;
}

function checkRepository() {
  const paths = new Set(execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean));
  const extensions = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".json", ".md", ".txt", ".yml", ".yaml", ".example"]);
  const findings = [];
  for (const file of paths) {
    if (!extensions.has(extname(file)) && !/(?:^|\/)\.env(?:\.|$)/.test(file)) continue;
    const path = resolve(file);
    if (!statSync(path, { throwIfNoEntry: false })?.isFile()) continue;
    findings.push(...inspectSecrets(readFileSync(path, "utf8"), file));
  }
  for (const finding of findings) console.error(`${finding.file}:${finding.line}: ${finding.kind}`);
  if (findings.length) { console.error("Retira las credenciales del repositorio y revoca cualquier clave expuesta."); process.exitCode = 1; }
  else console.log("Sin claves privadas ni secretos de participación en los archivos revisados.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) checkRepository();
