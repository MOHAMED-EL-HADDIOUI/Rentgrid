import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireLandlord } from "@/lib/authz";

export async function GET() {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, include: { units: true } });
  return NextResponse.json(props);
}

export async function POST(req: Request) {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const { name, address } = await req.json();
  if (!name) return NextResponse.json({ error: "name required" }, { status: 400 });
  const p = await prisma.property.create({ data: { name, address: address || "", ownerId: res.user.id } });
  return NextResponse.json(p);
}