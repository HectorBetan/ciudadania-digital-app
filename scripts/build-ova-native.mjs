import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const app = path.join(root, "apps/guardianes-demo");
const platform = process.argv[2];
// Use only after a fresh build when packaging both platforms from the same export.
const reuseVerifiedWeb = process.argv.includes("--reuse-verified-web");
const version = JSON.parse(readFileSync(path.join(app, "package.json"), "utf8")).version;
const localAppData = process.env.LOCALAPPDATA;
const cargoBin = path.join(process.env.CARGO_HOME || path.join(os.homedir(), ".cargo"), "bin");
if (existsSync(cargoBin)) process.env.PATH = [cargoBin, process.env.PATH || ""].join(path.delimiter);

function androidEnvironment() {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || (localAppData && path.join(localAppData, "Android/Sdk"));
  if (sdk) process.env.ANDROID_HOME = process.env.ANDROID_SDK_ROOT = sdk;
  const managedJava = localAppData && path.join(localAppData, "GuardianesDigitales/jdk21");
  if (!process.env.JAVA_HOME && managedJava && existsSync(managedJava)) {
    const directory = readdirSync(managedJava).find(name => existsSync(path.join(managedJava, name, "bin/java.exe")));
    if (directory) process.env.JAVA_HOME = path.join(managedJava, directory);
  }
  if (process.env.JAVA_HOME) process.env.PATH = [path.join(process.env.JAVA_HOME, "bin"), process.env.PATH || ""].join(path.delimiter);
  if (!process.env.OVA_ANDROID_BUILD_DIR && process.platform === "win32" && localAppData) {
    const workspaceId = createHash("sha256").update(root).digest("hex").slice(0, 12);
    process.env.OVA_ANDROID_BUILD_DIR = path.join(localAppData, "GuardianesDigitales/build/android", workspaceId);
  }
  return sdk;
}

function prerequisites(target) {
  const missing = [];
  if (target === "windows") {
    if (process.platform !== "win32") missing.push("Compila el instalador Windows desde Windows.");
    if (spawnSync("cargo", ["--version"], { windowsHide: true }).status !== 0) missing.push("Instala Rust MSVC con rustup.");
    const vswhere = path.join(process.env["ProgramFiles(x86)"] || "C:/Program Files (x86)", "Microsoft Visual Studio/Installer/vswhere.exe");
    const visualStudio = existsSync(vswhere) && spawnSync(vswhere, ["-latest", "-products", "*", "-requires", "Microsoft.VisualStudio.Component.VC.Tools.x86.x64", "-property", "installationPath"], { encoding: "utf8", windowsHide: true }).stdout?.trim();
    if (!visualStudio) missing.push("Instala C++ y Windows SDK: powershell -ExecutionPolicy Bypass -File .\\scripts\\install-ova-windows-build-tools.ps1");
  } else {
    const sdk = androidEnvironment();
    if (!sdk || !existsSync(path.join(sdk, "platforms/android-36/android.jar"))) missing.push("Instala Android SDK Platform 36 y configura ANDROID_HOME.");
    const java = spawnSync("java", ["-version"], { encoding: "utf8", windowsHide: true });
    const javaMajor = Number([java.stderr || "", java.stdout || ""].join("").match(/version "(\d+)/)?.[1]);
    if (java.status !== 0 || javaMajor < 21 || javaMajor > 24 || !javaMajor) missing.push("Configura JAVA_HOME con JDK 21 (compatible con Gradle 8.14.3).");
  }
  return missing;
}

function run(command, args, cwd = root) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function collectArtifact(source, target, extension) {
  const destination = path.join(root, "dist/guardianes-demo", version, target);
  mkdirSync(destination, { recursive: true });
  const name = ["Guardianes-Digitales", version, target].join("-") + "." + extension;
  const artifact = path.join(destination, name);
  copyFileSync(source, artifact);
  const data = readFileSync(artifact);
  const sha256 = createHash("sha256").update(data).digest("hex");
  writeFileSync(path.join(destination, "SHA256SUMS.txt"), sha256 + "  " + name + "\n");
  const inventory = JSON.parse(readFileSync(path.join(app, "out/offline-inventory.json"), "utf8"));
  writeFileSync(path.join(destination, "build-info.json"), JSON.stringify({
    version, platform: target, file: name, bytes: data.length, sha256, webVersion: inventory.version,
    signing: target === "android-debug" ? "Android debug: solo pruebas, no Google Play" : "Sin certificado de firma de editor",
  }, null, 2) + "\n");
  console.log("\nInstalador generado: " + artifact + "\nSHA-256: " + sha256);
}

if (platform === "check") {
  for (const target of ["windows", "android"]) {
    const missing = prerequisites(target);
    console.log(target + ": " + (missing.length ? missing.join("\n  ") : "herramientas detectadas"));
    if (missing.length) process.exitCode = 1;
  }
} else if (platform === "windows" || platform === "android") {
  const missing = prerequisites(platform);
  if (missing.length) throw new Error(missing.join("\n"));
  if (!reuseVerifiedWeb) run(process.execPath, ["scripts/build-ova-demo.mjs"]);
  run(process.execPath, ["scripts/verify-ova-demo.mjs"]);
  if (platform === "windows") {
    if (!existsSync(path.join(app, "src-tauri/Cargo.lock"))) throw new Error("Falta Cargo.lock; genera y revisa la resolución Rust antes de distribuir.");
    run(process.execPath, [path.join(root, "node_modules/@tauri-apps/cli/tauri.js"), "build", "--", "--locked"], app);
    const bundles = path.join(app, "src-tauri/target/release/bundle/nsis");
    const installer = readdirSync(bundles).find(name => name.includes("_" + version + "_") && name.endsWith("-setup.exe"));
    if (!installer) throw new Error("Tauri terminó sin producir el instalador NSIS esperado.");
    collectArtifact(path.join(bundles, installer), "windows-x64", "exe");
  } else {
    run(process.execPath, [path.join(root, "node_modules/@capacitor/cli/bin/capacitor"), "sync", "android"], app);
    if (process.platform === "win32") run("cmd.exe", ["/d", "/c", "gradlew.bat", "assembleDebug", "--no-daemon"], path.join(app, "android"));
    else run("./gradlew", ["assembleDebug", "--no-daemon"], path.join(app, "android"));
    const androidBuild = process.env.OVA_ANDROID_BUILD_DIR ? path.join(process.env.OVA_ANDROID_BUILD_DIR, "app") : path.join(app, "android/app/build");
    collectArtifact(path.join(androidBuild, "outputs/apk/debug/app-debug.apk"), "android-debug", "apk");
  }
} else throw new Error("Selecciona windows, android o check.");
