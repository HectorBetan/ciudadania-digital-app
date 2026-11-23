import type { Page } from "@playwright/test";
import type { LocalSession } from "../../src/lib/ova-demo/database";
export async function activeDemoSession(page: Page): Promise<LocalSession> {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.open("guardianes-demo");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const active = db.transaction("meta").objectStore("meta").get("active");
      active.onerror = () => { db.close(); reject(active.error); };
      active.onsuccess = () => {
        const saved = db.transaction("sessions").objectStore("sessions").get(active.result.value);
        saved.onerror = () => { db.close(); reject(saved.error); };
        saved.onsuccess = () => { db.close(); resolve(saved.result); };
      };
    };
  }));
}
