import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

export async function GET() {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (res.user.role === "tenant") {
    const payments = await prisma.payment.findMany({
      where: { tenantId: res.user.id },
      include: { unit: { include: { property: { select: { name: true } } } }, tenant: { select: { email: true, name: true } } },
      orderBy: { dueDate: "desc" },
    });
    return NextResponse.json(payments.map((p: any) => ({ ...p, property: p.unit.property })));
  }
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, include: { units: { include: { payments: { include: { tenant: true } } } } } });
  const all = props.flatMap((p: any) => p.units.flatMap((u: any) => u.payments.map((pay: any) => ({ ...pay, unit: u, property: p }))));
  return NextResponse.json(all);
}

export async function POST(req: Request) {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (res.user.role !== "landlord") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { unitId, tenantId, amount, dueDate, method, status } = await req.json();
  if (!unitId || !tenantId || amount == null || !dueDate) return NextResponse.json({ error: "unitId, tenantId, amount, dueDate required" }, { status: 400 });
  const unit = await prisma.unit.findFirst({ where: { id: unitId, property: { ownerId: res.user.id } }, select: { id: true } });
  if (!unit) return NextResponse.json({ error: "not found" }, { status: 404 });
  const lease = await prisma.tenantLease.findFirst({ where: { unitId, tenantId, unit: { property: { ownerId: res.user.id } } }, select: { id: true } });
  if (!lease) return NextResponse.json({ error: "tenant not on unit" }, { status: 400 });
  const cents = Math.round(Number(amount) * 100);
  const kind = String((await req.clone().json().catch(() => ({})))?.kind || "rent");
  const payment = await prisma.payment.create({ data: { unitId, tenantId, amount: cents, kind: kind === "late_fee" ? "late_fee" : "rent", method: method || "manual", status: status || "paid", dueDate: new Date(dueDate), paidAt: (status || "paid") === "paid" ? new Date() : null } });
  return NextResponse.json(payment);
}