import { afterEach, describe, expect, it, vi } from "vitest";

const originalEnv = { ...process.env };

afterEach(async () => {
  process.env = { ...originalEnv };
  vi.resetModules();
  vi.doUnmock("@/server/firebaseAdmin");
  const { getApps, deleteApp } = await import("firebase-admin/app");
  await Promise.all(getApps().filter(app => app.name === "platform-server").map(deleteApp));
});

describe("Firebase Admin configuration", () => {
  it("reports a malformed private key as a server configuration error", async () => {
    process.env.FIRESTORE_EMULATOR_HOST = "";
    process.env.FIREBASE_AUTH_EMULATOR_HOST = "";
    process.env.FIREBASE_ADMIN_PROJECT_ID = "example-project";
    process.env.FIREBASE_ADMIN_CLIENT_EMAIL = "firebase-admin@example-project.iam.gserviceaccount.com";
    process.env.FIREBASE_ADMIN_PRIVATE_KEY = '"-----BEGIN PRIVATE KEY-----\\ninvalid\\n-----END PRIVATE KEY-----\\n",';

    const { authenticate } = await import("@/server/authorization");
    await expect(authenticate(new Request("http://localhost/api/surveys", {
      headers: { authorization: "Bearer otherwise-valid-user-token" },
    }))).rejects.toMatchObject({
      code: "configuration",
      status: 503,
      message: "La clave privada de Firebase Admin no tiene un formato válido.",
    });
  });

  it("does not report a Firebase Admin credential failure as an invalid user session", async () => {
    vi.doMock("@/server/firebaseAdmin", () => ({
      adminAuth: () => ({
        verifyIdToken: vi.fn().mockRejectedValue(Object.assign(new Error("credential failure"), {
          code: "app/invalid-credential",
        })),
      }),
      adminDb: vi.fn(),
    }));

    const { authenticate } = await import("@/server/authorization");
    await expect(authenticate(new Request("http://localhost/api/surveys", {
      headers: { authorization: "Bearer otherwise-valid-user-token" },
    }))).rejects.toMatchObject({ code: "configuration", status: 503 });
  });
});
