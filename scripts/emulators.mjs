import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const mode = process.argv[2] ?? "start";
if (!["start", "test", "e2e", "ova"].includes(mode)) throw new Error("Unknown emulator mode");
const args = mode === "start" ? ["emulators:start"] : ["emulators:exec"];
args.push("--only", "firestore,auth", "--project", "demo-ciudadania-phase2a");
if (mode !== "start") {
  const spec = process.argv[3];
  if (spec && !(mode === "e2e" ? /^tests\/e2e\/[a-z0-9-]+\.spec\.ts$/ : /^tests\/emulator\/[a-z0-9-]+\.test\.ts$/).test(spec)) throw new Error("Invalid test path");
  args.push(mode === "ova" ? "pnpm exec playwright test --config playwright.ova-cloud.config.ts" : mode === "test" ? (spec ? `pnpm exec vitest run ${spec}` : "pnpm test:integration") : `pnpm exec playwright test${spec ? ` ${spec}` : ""}`);
}
// Firebase CLI treats any DEBUG value as verbose, including WARN. Do not print inherited environments.
const env = { ...process.env, DEBUG: "", FIREBASE_CLI_DISABLE_UPDATE_CHECK: "true", FIREBASE_ADMIN_PROJECT_ID: "demo-ciudadania-phase2a" };
delete env.FIREBASE_TOKEN;
const child = spawn(process.execPath, [require.resolve("firebase-tools/lib/bin/firebase.js"), ...args], { stdio: "inherit", env, windowsHide: true });
child.on("exit", code => process.exit(code ?? 1));
