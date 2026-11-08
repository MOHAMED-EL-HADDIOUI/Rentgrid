import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireLandlord } from "@/lib/authz";

export async function GET() {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const props = await prisma.property.findMany({ where: { ownerId: res.user.id }, select: { id: true } });
  const ids = props.map((p: { id: string }) => p.id);
  const expenses = await prisma.expense.findMany({ where: { propertyId: { in: ids } }, include: { property: true }, orderBy: { date: "desc" } });
  return NextResponse.json(expenses);
}

export async function POST(req: Request) {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const ct = req.headers.get("content-type") || "";
  let propertyId: string, category: string, amount: number, date: string, description: string | undefined, receiptUrl: string | undefined;
  if (ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    propertyId = String(fd.get("propertyId") || "");
    category = String(fd.get("category") || "");
    amount = Number(fd.get("amount"));
    date = String(fd.get("date") || "");
    description = String(fd.get("description") || "") || undefined;
    const file = fd.get("receipt");
    if (file && typeof file !== "string" && (file as File).name) {
      const f = file as File;
      const { writeFile, mkdir } = await import("fs/promises");
      const path = await import("path");
      const dir = process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
      await mkdir(dir, { recursive: true });
      const name = `${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const bytes = Buffer.from(await f.arrayBuffer());
      await writeFile(path.join(dir, name), bytes);
      receiptUrl = `/api/uploads/${name}`;
    }
  } else {
    const body = await req.json();
    ({ propertyId, category, amount, date, description, receiptUrl } = body);
  }
  if (!propertyId || !category) return NextResponse.json({ error: "propertyId and category required" }, { status: 400 });
  const prop = await prisma.property.findFirst({ where: { id: propertyId, ownerId: res.user.id }, select: { id: true } });
  if (!prop) return NextResponse.json({ error: "not found" }, { status: 404 });
  const e = await prisma.expense.create({ data: { propertyId, ownerId: res.user.id, category, amount: Math.round(Number(amount) * 100), date: new Date(date), description, receiptUrl } });
  return NextResponse.json(e);
}