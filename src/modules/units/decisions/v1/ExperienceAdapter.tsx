"use client";
import type { UnitExperienceProps } from "@/lib/units/types";
import Experience from "./Experience";
import { validateDecisionProgress } from "./lib/validation";
export default function ExperienceAdapter({ initial, completed = false, ...props }: UnitExperienceProps) {
  return <Experience initial={validateDecisionProgress(initial, completed)} {...props} />;
}
