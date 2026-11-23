export function isNative() {
  if (typeof window === "undefined") return false;
  const platform = window as Window & { __TAURI_INTERNALS__?: unknown; Capacitor?: { isNativePlatform?(): boolean } };
  return Boolean(platform.__TAURI_INTERNALS__ || platform.Capacitor?.isNativePlatform?.());
}
