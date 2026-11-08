import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { money } from "@/lib/format";

export default async function TenantHome() {
  const session = await auth();
  const user = session?.user as any;
  if (!user?.id) redirect("/login");
  if (user.role !== "tenant") redirect("/app/dashboard");
  const leases = await prisma.tenantLease.findMany({
    where: { tenantId: user.id, active: true },
    include: { unit: { include: { property: true } }, tenant: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Home</h1>
      {!leases.length && <p className="text-sm text-slate-500">No active lease found. Contact your landlord.</p>}
      <ul className="space-y-3">
        {leases.map((l: any) => (
          <li key={l.id} className="bg-white border rounded p-4">
            <div className="font-semibold">{l.unit.property.name} — {l.unit.label}</div>
            <div className="text-sm text-slate-600">{l.unit.property.address}</div>
            <div className="text-sm mt-1">Rent: <span className="font-mono">{money(l.rent)}</span> · Due day: {l.dueDay}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
