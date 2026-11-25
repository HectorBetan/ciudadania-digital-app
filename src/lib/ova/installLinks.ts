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

// These values are set only after a real, verified file has a public HTTPS URL.
export const nativeDownloads = {
  windows: publishedDownload("Windows", process.env.NEXT_PUBLIC_OVA_WINDOWS_DOWNLOAD_URL, process.env.NEXT_PUBLIC_OVA_WINDOWS_VERSION, process.env.NEXT_PUBLIC_OVA_WINDOWS_SIZE, process.env.NEXT_PUBLIC_OVA_WINDOWS_SHA256),
  android: publishedDownload("Android", process.env.NEXT_PUBLIC_OVA_ANDROID_DOWNLOAD_URL, process.env.NEXT_PUBLIC_OVA_ANDROID_VERSION, process.env.NEXT_PUBLIC_OVA_ANDROID_SIZE, process.env.NEXT_PUBLIC_OVA_ANDROID_SHA256),
};
