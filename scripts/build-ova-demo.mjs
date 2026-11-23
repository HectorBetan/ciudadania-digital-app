import { cp, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("../", import.meta.url));
const target = path.join(root, "apps/guardianes-demo");
// Generated assets only. No copies of .env files, research pages or server code.
await mkdir(path.join(target, "public"), { recursive: true });
await cp(path.join(root, "public/ova"), path.join(target, "public/ova"), { recursive: true });
await cp(path.join(target, "static"), path.join(target, "public"), { recursive: true });
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
for (const key of Object.keys(env)) {
  if (/FIREBASE|PARTICIPATION_SECRET/.test(key)) delete env[key];
}
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "build", target], {
  cwd: target, env, stdio: "inherit", windowsHide: true,
});
child.on("error", error => { console.error(error.message); process.exitCode = 1; });
child.on("exit", async code => {
  process.exitCode = code ?? 1;
  if (code === 0) try { await import("./prepare-ova-offline.mjs"); } catch (error) { console.error(error); process.exitCode = 1; }
});
