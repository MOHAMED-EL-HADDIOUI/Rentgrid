import { prisma } from "@/lib/db";

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

export async function applyLateFeesForOwner(ownerId: string, asOf = new Date()) {
  const leases = await prisma.tenantLease.findMany({
    where: { active: true, unit: { property: { ownerId } } },
    include: { unit: { include: { payments: { where: { kind: "rent" } } } } },
  });
  let created = 0;
  for (const lease of leases) {
    const paidRents = lease.unit.payments.filter((p: any) => p.tenantId === lease.tenantId && p.status === "paid");
    for (const rentPay of paidRents) {
      const due = new Date(rentPay.dueDate);
      const graceEnd = addDays(due, lease.graceDays ?? 0);
      if (asOf <= graceEnd) continue;
      const exists = await prisma.payment.findFirst({ where: { tenantId: lease.tenantId, unitId: lease.unitId, kind: "late_fee", chargeExternalId: `late:${rentPay.id}` } });
      if (exists) continue;
      const fee = lease.lateFeeType === "percent" ? Math.round(rentPay.amount * (lease.lateFee / 10000)) : lease.lateFee;
      if (!fee || fee <= 0) continue;
      await prisma.payment.create({
        data: {
          tenantId: lease.tenantId,
          unitId: lease.unitId,
          amount: fee,
          kind: "late_fee",
          status: "pending",
          method: "manual",
          dueDate: graceEnd,
          chargeExternalId: `late:${rentPay.id}`,
          note: `Late fee for rent due ${due.toISOString().slice(0, 10)}`,
        },
      });
      created++;
    }
  }
  return { created };
}
