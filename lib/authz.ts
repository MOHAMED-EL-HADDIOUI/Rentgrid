import { NextResponse } from "next/server";
import { auth } from "@/auth";

export type AppUser = { id: string; role: "landlord" | "tenant"; email?: string | null; name?: string | null };

export async function requireUser() {
  const session = await auth();
  const user = session?.user as any;
  if (!user?.id) return { error: NextResponse.json({ error: "unauth" }, { status: 401 }) as NextResponse };
  return { user: { id: String(user.id), role: (user.role as AppUser["role"]) || "landlord", email: user.email, name: user.name } as AppUser };
}

export async function requireLandlord() {
  const res = await requireUser();
  if ("error" in res) return res;
  if (res.user.role !== "landlord") return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) as NextResponse };
  return res;
}
