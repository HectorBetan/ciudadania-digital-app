import { cp, mkdir, copyFile } from "node:fs/promises";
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
await copyFile(path.join(root, "src/lib/ova/native-downloads.json"), path.join(target, "public/native-downloads.json"));
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
// Read only the public web configuration into the independent build. The root
// environment is never copied into the app directory or passed to Next wholesale.
if (env.OVA_CLOUD_DISABLED !== "1") {
  const nextRequire = createRequire(require.resolve("next/package.json"));
  const { combinedEnv } = nextRequire("@next/env").loadEnvConfig(root, false, { info() {}, error() {} });
  for (const key of ["PROJECT_ID", "API_KEY", "APP_ID", "AUTH_DOMAIN"]) {
    const targetKey = `NEXT_PUBLIC_OVA_DEMO_${key}`;
    const value = env[targetKey] ?? combinedEnv[`NEXT_PUBLIC_FIREBASE_${key}`];
    if (value) env[targetKey] = value;
  }
} else {
  for (const key of Object.keys(env)) if (key.startsWith("NEXT_PUBLIC_OVA_DEMO_")) delete env[key];
}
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
