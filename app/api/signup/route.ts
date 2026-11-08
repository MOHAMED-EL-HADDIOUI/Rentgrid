import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    const exists = await prisma.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (exists) return NextResponse.json({ error: "Account exists" }, { status: 409 });
    const hashed = await bcrypt.hash(String(password), 10);
    const user = await prisma.user.create({ data: { name, email: String(email).toLowerCase(), password: hashed, role: "landlord" } });
    return NextResponse.json({ id: user.id });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "error" }, { status: 500 });
  }
}