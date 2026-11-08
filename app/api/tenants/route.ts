import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { requireLandlord } from "@/lib/authz";
import { sendMail } from "@/lib/notify";

export async function GET() {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, include: { units: { include: { leases: { include: { tenant: true } } } } } });
  const tenants = props.flatMap((p: any) => p.units.flatMap((u: any) => u.leases.map((l: any) => ({ ...l, unit: u, property: p }))));
  return NextResponse.json(tenants);
}

export async function POST(req: Request) {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const { email, name, unitId, rent, startDate } = await req.json();
  if (!email || !unitId || !startDate) return NextResponse.json({ error: "email, unitId, startDate required" }, { status: 400 });
  const unit = await prisma.unit.findFirst({ where: { id: unitId, property: { ownerId: res.user.id } }, select: { id: true } });
  if (!unit) return NextResponse.json({ error: "not found" }, { status: 404 });
  const low = String(email).toLowerCase();
  let user = await prisma.user.findUnique({ where: { email: low } });
  let invited = false;
  if (!user) { user = await prisma.user.create({ data: { email: low, name, password: await bcrypt.hash("changeme123", 10), role: "tenant" } }); invited = true; }
  const lease = await prisma.tenantLease.create({ data: { unitId, tenantId: user.id, rent: Math.round(Number(rent) * 100), startDate: new Date(startDate) } });
  if (invited) await sendMail({ to: low, subject: "RentGrid tenant account", text: `A RentGrid account was created for you. Sign in at ${process.env.NEXTAUTH_URL || "the app"} with your email. Temporary password: changeme123 (ask your landlord to reset if needed).` }).catch(() => null);
  return NextResponse.json({ user, lease });
}