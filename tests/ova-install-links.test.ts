import { afterEach, describe, expect, it, vi } from "vitest";

const checksum = "a".repeat(64);
const file = { platform: "Windows", url: "https://example.org/guardianes.exe", version: "1.18.0", size: "323.4 MB", sha256: checksum };
vi.mock("../src/lib/ova/native-downloads.json", () => ({ default: { windows: { platform: "Windows", url: "https://example.org/guardianes.exe", version: "1.18.0", size: "323.4 MB", sha256: "a".repeat(64) }, android: null } }));

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("verified installer links", () => {
  it("allows installed packages to obtain both verified installers from the public OVA", async () => {
    const base = "https://github.com/HectorBetan/guardianes-digitales-descargas/releases/download/v1.19.0/";
    const latest = { windows: { ...file, url: base + "windows.exe", version: "1.19.0" }, android: { ...file, platform: "Android", url: base + "android.apk", version: "1.19.0" } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => latest }));
    const { currentNativeDownloads } = await import("../src/lib/ova/installLinks");
    expect((await currentNativeDownloads()).android?.version).toBe("1.19.0");
  });
  it("retains known downloads when remote metadata points outside the distribution repository", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ windows: file, android: { ...file, platform: "Android" } }) }));
    const { currentNativeDownloads, nativeDownloads } = await import("../src/lib/ova/installLinks");
    expect(await currentNativeDownloads()).toEqual(nativeDownloads);
  });
  it("uses the verified publication without Vercel environment setup", async () => {
    const { nativeDownloads } = await import("../src/lib/ova/installLinks");
    expect(nativeDownloads.windows).toEqual(file);
    expect(nativeDownloads.android).toBeNull();
  });
  it("accepts a complete HTTPS override for another verified hosting service", async () => {
    vi.stubEnv("NEXT_PUBLIC_OVA_WINDOWS_DOWNLOAD_URL", "https://downloads.example.org/windows.exe");
    vi.stubEnv("NEXT_PUBLIC_OVA_WINDOWS_VERSION", "1.19.0");
    vi.stubEnv("NEXT_PUBLIC_OVA_WINDOWS_SIZE", "324 MB");
    vi.stubEnv("NEXT_PUBLIC_OVA_WINDOWS_SHA256", "B".repeat(64));
    const { nativeDownloads } = await import("../src/lib/ova/installLinks");
    expect(nativeDownloads.windows).toMatchObject({ url: "https://downloads.example.org/windows.exe", version: "1.19.0", sha256: "b".repeat(64) });
  });
  it.each(["http://example.org/file.apk", "https://user:password@example.org/file.apk", "javascript:alert(1)"])("does not activate an unsafe link: %s", async url => {
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_DOWNLOAD_URL", url);
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_VERSION", "1.18.0");
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_SIZE", "27.8 MB");
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_SHA256", checksum);
    const { nativeDownloads } = await import("../src/lib/ova/installLinks");
    expect(nativeDownloads.android).toBeNull();
  });
  it("does not activate a file without a valid verification hash", async () => {
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_DOWNLOAD_URL", "https://example.org/file.apk");
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_VERSION", "1.18.0");
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_SIZE", "27.8 MB");
    vi.stubEnv("NEXT_PUBLIC_OVA_ANDROID_SHA256", "invalid");
    const { nativeDownloads } = await import("../src/lib/ova/installLinks");
    expect(nativeDownloads.android).toBeNull();
  });
});
