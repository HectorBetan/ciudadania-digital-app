"use client";
import { api } from "@/lib/apiClient";
import { legacyDemoStore } from "@/lib/ova-demo/legacyStore";
import { useOvaController } from "./useOvaController";
export type { PublicOvaSession } from "./useOvaController";

const classroomRequest = <T,>(data: unknown) => api<T>("/api/ova/play", data);
/** Compatibility adapter: the research URL and request/response contracts are unchanged. */
export function useOvaGame(code?: string) {
  return useOvaController(code ? { kind: "classroom", code, request: classroomRequest } : { kind: "demo", store: legacyDemoStore });
}
