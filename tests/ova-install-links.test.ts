import { afterEach, describe, expect, it, vi } from "vitest";

const checksum = "a".repeat(64);
const file = { platform: "Windows", url: "https://example.org/guardianes.exe", version: "1.18.0", size: "323.4 MB", sha256: checksum };
vi.mock("../src/lib/ova/native-downloads.json", () => ({ default: { windows: { platform: "Windows", url: "https://example.org/guardianes.exe", version: "1.18.0", size: "323.4 MB", sha256: "a".repeat(64) }, android: null } }));

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("verified installer links", () => {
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
