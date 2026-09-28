import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const env = { ...process.env,
  NEXT_PUBLIC_USE_FIREBASE_EMULATORS: "true", NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-ciudadania-phase2a",
  NEXT_PUBLIC_FIREBASE_API_KEY: "fake-api-key", NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "demo-ciudadania-phase2a.firebaseapp.com",
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: "demo-ciudadania-phase2a.appspot.com", NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: "123456",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:123456:web:emulator", FIREBASE_ADMIN_PROJECT_ID: "demo-ciudadania-phase2a",
  FIREBASE_ADMIN_CLIENT_EMAIL: "", FIREBASE_ADMIN_PRIVATE_KEY: "", FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099", PARTICIPATION_SECRET: "local-demo-secret-never-use-in-production-12345", DEBUG: ""
};
const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "--hostname", "127.0.0.1", "--port", "3100"], { env, stdio: "inherit", windowsHide: true });
child.on("exit", code => process.exit(code ?? 1));
