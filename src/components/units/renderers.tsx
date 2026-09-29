"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { UnitExperienceProps, UnitRun } from "@/lib/units/types";
import { Card } from "@/components/ui";
const experiences: Record<string, ComponentType<UnitExperienceProps>> = {
  "decisions-v1": dynamic(() => import("@/modules/units/decisions/v1/ExperienceAdapter"), { loading: () => <Card>Cargando la historia…</Card> }),
};
const results: Record<string, ComponentType<{ run: UnitRun }>> = {
  "decisions-v1": dynamic(() => import("@/modules/units/decisions/v1/RunResults"), { loading: () => <Card>Cargando recorrido…</Card> }),
};
export const getUnitExperience = (versionId: string) => experiences[versionId];
export const getUnitRunResults = (versionId: string) => results[versionId];
