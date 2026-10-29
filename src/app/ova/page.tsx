import Link from "next/link";
import { OvaPlayer } from "@/components/ova/OvaPlayer";
export default function Page() { return <><div className="mb-4 flex justify-end"><Link href="/admin/ova" className="platform-link bg-white text-blue-800">Acceso docente</Link></div><OvaPlayer /></>; }
