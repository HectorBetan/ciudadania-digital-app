"use client";
import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui";

export default function SRedirect() {
  const sp = useSearchParams();
  const r = useRouter();
  useEffect(() => {
    const inst = sp.get("inst");
    const sid = sp.get("sid");
    if (inst && sid) r.replace(`/s/${encodeURIComponent(inst)}/${encodeURIComponent(sid)}`);
  }, [sp, r]);
  return <Card>Redirigiendo…</Card>;
}
