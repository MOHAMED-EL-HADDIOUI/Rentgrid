import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireLandlord } from "@/lib/authz";

export async function GET() {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, select: { id: true, name: true } });
  const ids = props.map((p: { id: string }) => p.id);
  const expenses = await prisma.expense.findMany({ where: { propertyId: { in: ids } }, include: { property: true }, orderBy: { date: "desc" } });
  const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = ["Property,Date,Category,AmountUSD,Description"];
  for (const e of expenses) {
    lines.push(`${esc(e.property?.name || "")},${e.date.toISOString().slice(0, 10)},${esc(e.category)},${(e.amount / 100).toFixed(2)},${esc(e.description || "")}`);
  }
  const byCat: Record<string, number> = {};
  for (const e of expenses) byCat[e.category] = (byCat[e.category] || 0) + e.amount;
  lines.push("");
  lines.push("Schedule-E-style totals");
  lines.push("Category,TotalUSD");
  for (const [k, v] of Object.entries(byCat)) lines.push(`${esc(k)},${(v / 100).toFixed(2)}`);
  const csv = lines.join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="rentgrid-tax-report.csv"` } });
}