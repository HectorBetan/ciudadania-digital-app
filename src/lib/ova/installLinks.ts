import publishedFiles from "./native-downloads.json";

export type NativeDownload = {
  platform: "Windows" | "Android";
  url: string;
  version: string;
  size: string;
  sha256: string;
};

function publishedDownload(
  platform: NativeDownload["platform"],
  urlValue: string | undefined,
  version: string | undefined,
  size: string | undefined,
  sha256: string | undefined,
): NativeDownload | null {
  if (!urlValue || !version || !size || !sha256) return null;
  try {
    const url = new URL(urlValue);
    if (url.protocol !== "https:" || url.username || url.password || !/^[a-f0-9]{64}$/i.test(sha256)) return null;
    return { platform, url: url.href, version, size, sha256: sha256.toLowerCase() };
  } catch {
    return null;
  }
}

function verifiedFile(platform: NativeDownload["platform"], value: Omit<NativeDownload, "platform"> | null): NativeDownload | null {
  return value && publishedDownload(platform, value.url, value.version, value.size, value.sha256);
}

// The publication script writes this manifest only after downloading both public
// files without authentication and checking their complete SHA-256 hashes.
// Environment overrides remain available for a different verified hosting service.
export const nativeDownloads = {
  windows: publishedDownload("Windows", process.env.NEXT_PUBLIC_OVA_WINDOWS_DOWNLOAD_URL, process.env.NEXT_PUBLIC_OVA_WINDOWS_VERSION, process.env.NEXT_PUBLIC_OVA_WINDOWS_SIZE, process.env.NEXT_PUBLIC_OVA_WINDOWS_SHA256) ?? verifiedFile("Windows", publishedFiles.windows),
  android: publishedDownload("Android", process.env.NEXT_PUBLIC_OVA_ANDROID_DOWNLOAD_URL, process.env.NEXT_PUBLIC_OVA_ANDROID_VERSION, process.env.NEXT_PUBLIC_OVA_ANDROID_SIZE, process.env.NEXT_PUBLIC_OVA_ANDROID_SHA256) ?? verifiedFile("Android", publishedFiles.android),
};

/** Installed packages can discover the currently verified installers without
 * embedding their own binary's hash (which would be circular). */
export async function currentNativeDownloads() {
  try {
    const response = await fetch("https://guardianes-digitales-ova.vercel.app/native-downloads.json", { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return nativeDownloads;
    const value = await response.json();
    const windows = verifiedFile("Windows", value.windows); const android = verifiedFile("Android", value.android);
    const expected = "https://github.com/HectorBetan/guardianes-digitales-descargas/releases/download/";
    if (!windows?.url.startsWith(expected) || !android?.url.startsWith(expected) || windows.version !== android.version) return nativeDownloads;
    return { windows, android };
  } catch { return nativeDownloads; }
}
