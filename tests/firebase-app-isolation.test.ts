import { afterEach, describe, expect, it } from "vitest";
import { deleteApp, getApps, initializeApp } from "firebase/app";
import { firebaseAppForName } from "../src/lib/firebaseApps";

const options = { projectId: "demo-ciudadania-phase2a", apiKey: "fake-api-key", appId: "isolation-test" };
afterEach(async () => { await Promise.all(getApps().map(app => deleteApp(app))); });

describe("Firebase application identity does not depend on initialization order", () => {
  it("keeps research on DEFAULT when a named demo was registered first", () => {
    const demo = initializeApp(options, "guardianes-demo");
    const research = firebaseAppForName(options);
    expect(research.name).toBe("[DEFAULT]");
    expect(research).not.toBe(demo);
    expect(firebaseAppForName(options)).toBe(research);
    expect(firebaseAppForName(options, "guardianes-demo")).toBe(demo);
  });
  it("preserves an existing research instance when demo is created later", () => {
    const research = initializeApp(options);
    const demo = firebaseAppForName(options, "guardianes-demo");
    expect(firebaseAppForName(options)).toBe(research);
    expect(demo).not.toBe(research);
    expect(research.options).toEqual(options);
  });
});
