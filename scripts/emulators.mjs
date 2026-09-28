import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const mode = process.argv[2] ?? "start";
if (!["start", "test", "e2e"].includes(mode)) throw new Error("Unknown emulator mode");
const args = mode === "start" ? ["emulators:start"] : ["emulators:exec"];
args.push("--only", "firestore,auth", "--project", "demo-ciudadania-phase2a");
if (mode !== "start") args.push(mode === "test" ? "pnpm test:integration" : "pnpm exec playwright test");
// Firebase CLI treats any DEBUG value as verbose, including WARN. Do not print inherited environments.
const env = { ...process.env, DEBUG: "", FIREBASE_CLI_DISABLE_UPDATE_CHECK: "true", FIREBASE_ADMIN_PROJECT_ID: "demo-ciudadania-phase2a" };
delete env.FIREBASE_TOKEN;
const child = spawn(process.execPath, [require.resolve("firebase-tools/lib/bin/firebase.js"), ...args], { stdio: "inherit", env, windowsHide: true });
child.on("exit", code => process.exit(code ?? 1));
