import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { money } from "@/lib/format";

export default async function Dashboard() {
  const session = await auth();
  const user = session?.user as any;
  if (!user?.id) redirect("/login");
  if (user.role === "tenant") redirect("/app/tenant");
  const props = await prisma.property.findMany({ where: { ownerId: user.id }, include: { units: { include: { payments: true } } } });
  const unitCount = props.reduce((a: number, p: any) => a + p.units.length, 0);
  const collected = props
    .flatMap((p: any) => p.units.flatMap((u: any) => u.payments))
    .filter((p: any) => p.status === "paid")
    .reduce((s: number, p: any) => s + p.amount, 0);
  const expected = props.flatMap((p: any) => p.units).reduce((s: number, u: any) => s + u.rent, 0);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        <Kpi title="Properties" value={props.length} />
        <Kpi title="Units" value={unitCount} />
        <Kpi title="Monthly expected rent" value={money(expected)} />
        <Kpi title="Collected to date" value={money(collected)} />
      </div>
      <p className="text-slate-500 text-sm">Add properties and units to get started → Properties & Units.</p>
    </div>
  );
}
function Kpi({ title, value }: { title: string; value: any }) {
  return <div className="bg-white border rounded p-4"><div className="text-sm text-slate-500">{title}</div><div className="text-xl font-bold">{value}</div></div>;
}