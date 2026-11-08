import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireLandlord } from "@/lib/authz";

export async function POST(req: Request) {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const { propertyId, label, rent } = await req.json();
  if (!propertyId || !label) return NextResponse.json({ error: "propertyId and label required" }, { status: 400 });
  const prop = await prisma.property.findFirst({ where: { id: propertyId, ownerId: res.user.id }, select: { id: true } });
  if (!prop) return NextResponse.json({ error: "not found" }, { status: 404 });
  const unit = await prisma.unit.create({ data: { propertyId, label, rent: Math.round(Number(rent) * 100) } });
  return NextResponse.json(unit);
}