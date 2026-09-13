"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui";

function SRedirectInner() {
  const sp = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const inst = sp.get("inst");
    const sid = sp.get("sid");
    if (inst && sid) router.replace(`/s/${encodeURIComponent(inst)}/${encodeURIComponent(sid)}`);
  }, [sp, router]);

  return <Card>Redirigiendo...</Card>;
}

export default function SRedirect() {
  return (
    <Suspense fallback={<Card>Redirigiendo...</Card>}>
      <SRedirectInner />
    </Suspense>
  );
}
