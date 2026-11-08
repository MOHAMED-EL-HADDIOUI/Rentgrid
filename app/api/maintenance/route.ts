import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

export async function GET() {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (res.user.role === "tenant") {
    const reqs = await prisma.maintenanceRequest.findMany({ where: { reporterId: res.user.id }, orderBy: { createdAt: "desc" } });
    return NextResponse.json(reqs);
  }
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, select: { id: true } });
  const ids = props.map((p: { id: string }) => p.id);
  const reqs = await prisma.maintenanceRequest.findMany({
    where: { OR: [{ propertyId: { in: ids } }, { reporterId: res.user.id, propertyId: null }] },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(reqs);
}

export async function POST(req: Request) {
  const res = await requireUser();
  if ("error" in res) return res.error;
  const { description, propertyId, unitId } = await req.json();
  if (!description) return NextResponse.json({ error: "description required" }, { status: 400 });
  if (res.user.role === "tenant") {
    if (!unitId) return NextResponse.json({ error: "unitId required" }, { status: 400 });
    const lease = await prisma.tenantLease.findFirst({ where: { unitId, tenantId: res.user.id }, select: { unit: { select: { propertyId: true } } } });
    if (!lease) return NextResponse.json({ error: "not found" }, { status: 404 });
    const r = await prisma.maintenanceRequest.create({ data: { description, reporterId: res.user.id, propertyId: lease.unit.propertyId, unitId } });
    return NextResponse.json(r);
  }
  if (propertyId) {
    const prop = await prisma.property.findFirst({ where: { id: propertyId, ownerId: res.user.id }, select: { id: true } });
    if (!prop) return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const r = await prisma.maintenanceRequest.create({ data: { description, reporterId: res.user.id, propertyId: propertyId || null, unitId: unitId || null } });
  return NextResponse.json(r);
}

export async function PATCH(req: Request) {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (res.user.role !== "landlord") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id, status } = await req.json();
  if (!id || !status) return NextResponse.json({ error: "id and status required" }, { status: 400 });
  const existing = await prisma.maintenanceRequest.findUnique({ where: { id }, select: { propertyId: true, reporterId: true } });
  if (!existing) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (existing.propertyId) {
    const prop = await prisma.property.findFirst({ where: { id: existing.propertyId, ownerId: res.user.id }, select: { id: true } });
    if (!prop) return NextResponse.json({ error: "not found" }, { status: 404 });
  } else if (existing.reporterId !== res.user.id) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const r = await prisma.maintenanceRequest.update({ where: { id }, data: { status } });
  return NextResponse.json(r);
}