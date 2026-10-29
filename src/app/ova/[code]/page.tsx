import { OvaPlayer } from "@/components/ova/OvaPlayer";
export default function Page({ params }: { params: { code: string } }) { return <OvaPlayer code={params.code} />; }
