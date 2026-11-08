import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

export async function GET() {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (res.user.role === "tenant") {
    const leases = await prisma.tenantLease.findMany({
      where: { tenantId: res.user.id, active: true },
      include: { unit: { include: { property: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(leases);
  }
  return NextResponse.json({ error: "forbidden" }, { status: 403 });
}
