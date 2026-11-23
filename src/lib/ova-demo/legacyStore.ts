import { clearDemo, readDemo, writeDemo } from "../ova/localStore";
import { DEMO_PROFILE_KEY, demoName } from "../ova/preferences";
import type { DemoSaveStore } from "../ova/runtime";

/** No migration or new persistence yet: the portal and standalone demo use identical keys. */
export const legacyDemoStore: DemoSaveStore = {
  read: readDemo,
  write: writeDemo,
  clear: clearDemo,
  readName: () => demoName(localStorage.getItem(DEMO_PROFILE_KEY)),
  writeName: name => localStorage.setItem(DEMO_PROFILE_KEY, name),
  clearName: () => localStorage.removeItem(DEMO_PROFILE_KEY),
};
