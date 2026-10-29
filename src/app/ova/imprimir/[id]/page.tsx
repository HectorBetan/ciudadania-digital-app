import { OvaPrint } from "@/components/ova/OvaPrint";
export default function Page({ params, searchParams }: { params: { id: string }; searchParams: { tipo?: string; momento?: string } }) {
  const moment = Number(searchParams.momento); return <OvaPrint id={params.id} type={searchParams.tipo} moment={Number.isInteger(moment) && moment >= 1 && moment <= 7 ? moment : undefined} />;
}
