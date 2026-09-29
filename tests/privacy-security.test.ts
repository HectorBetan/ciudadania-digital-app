import { describe, expect, it, vi } from "vitest";
import { createHmac, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { inspectSecrets } from "../scripts/check-secrets.mjs";
import { authorize, validRoleGrant } from "@/server/authorization";
import { signAdmission, verifyAdmission } from "@/server/tokens";
import { legacyExportRow } from "@/lib/legacyExport";
import type { SubmissionDoc } from "@/lib/types";

describe("Privacy and configuration boundaries", () => {
  it("detects a real escaped PEM and reports only its location", () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const findings = inspectSecrets(`FIREBASE_ADMIN_PRIVATE_KEY='${pem.replace(/\n/g, "\\n")}'`, ".env.example");
    expect(findings).toEqual([{ file: ".env.example", line: 1, kind: "private-key" }]);
    expect(JSON.stringify(findings)).not.toContain("BEGIN");
    expect(inspectSecrets("FIREBASE_ADMIN_PRIVATE_KEY=\nPARTICIPATION_SECRET=", ".env.example")).toEqual([]);
    expect(inspectSecrets("PARTICIPATION_SECRET=some-known-value", ".env.example")).toMatchObject([{ line: 1, kind: "participation-secret" }]);
  });
  it.each([null, { roles: "superadmin", institutionIds: [] }, { roles: ["teacher", "unknown"], institutionIds: ["A"] }, { roles: ["teacher"], institutionIds: "A" }, { roles: ["teacher"], institutionIds: ["A/other"] }])("denies malformed grants without substring authorization", grant => {
    expect(validRoleGrant(grant)).toBe(false);
    expect(() => authorize({ email: "fixture@example.test", grant } as never, "A")).toThrow();
  });
  it.each([null, { scope: "survey", instId: "A/other", sid: "S", version: "v", expires: 9e15 }, { scope: "survey", instId: "A", sid: "S", version: 1, expires: 9e15 }, { scope: "unit", instId: "A", sid: "S", version: "v", expires: 9e15 }])("denies signed malformed admission payloads", payload => {
    process.env.PARTICIPATION_SECRET = "test-secret-with-at-least-thirty-two-characters";
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const signature = createHmac("sha256", process.env.PARTICIPATION_SECRET).update(encoded).digest("base64url");
    expect(() => verifyAdmission(`${encoded}.${signature}`, payload?.scope === "unit" ? "unit" : "survey")).toThrow("Acceso inválido");
  });
  it("expires admission after 24 hours and invalidates it when the signing secret rotates", () => {
    process.env.PARTICIPATION_SECRET = "test-secret-with-at-least-thirty-two-characters";
    const now = Date.now();
    const time = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const token = signAdmission({ scope: "survey", instId: "A", sid: "S", version: "v" });
      time.mockReturnValue(now + 24 * 60 * 60 * 1000);
      expect(() => verifyAdmission(token, "survey")).toThrow("venció");
      time.mockReturnValue(now);
      process.env.PARTICIPATION_SECRET = "rotated-test-secret-at-least-thirty-two-characters";
      expect(() => verifyAdmission(token, "survey")).toThrow("Acceso inválido");
    } finally { time.mockRestore(); }
  });
  it("exports responses and version references while excluding internal and historical identity fields", () => {
    const row = { attemptId: "att_local", anonId: "anon_local", instId: "A", sid: "S", cycle: "45", mode: "pre", dilemmaForm: "A", cdecVersion: "short", createdAt: "2026-09-28T00:00:00Z", deviceId: "dev_private", uid: "private-user", requestHash: "private-request-hash", meta: { instrumentSnapshotHash: "applied-hash", resumeSecretHash: "private-resume-hash" }, payload: { cdec: { Q1: 2 } } };
    const exported = legacyExportRow(row as SubmissionDoc);
    expect(exported.meta).toEqual({ instrumentSnapshotHash: "applied-hash" });
    expect(exported.payload).toEqual({ cdec: { Q1: 2 } });
    expect(JSON.stringify(exported)).not.toContain("private");
    expect(row.deviceId).toBe("dev_private");
  });
  it("declares compound production indexes for filtered collection and global analysis queries", () => {
    const indexes = JSON.parse(readFileSync("firestore.indexes.json", "utf8"));
    for (const scope of ["COLLECTION", "COLLECTION_GROUP"]) expect(indexes.indexes).toContainEqual({ collectionGroup: "submissions", queryScope: scope, fields: [{ fieldPath: "cycle", order: "ASCENDING" }, { fieldPath: "cdecVersion", order: "ASCENDING" }, { fieldPath: "createdAt", order: "DESCENDING" }] });
    expect(indexes.fieldOverrides.find((field: { collectionGroup: string; fieldPath: string }) => field.collectionGroup === "submissions" && field.fieldPath === "createdAt").indexes).toContainEqual({ order: "DESCENDING", queryScope: "COLLECTION_GROUP" });
  });
});
