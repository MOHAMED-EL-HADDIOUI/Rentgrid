import { NextResponse } from "next/server";
import { requireLandlord } from "@/lib/authz";
import { applyLateFeesForOwner } from "@/lib/lateFees";

export async function POST() {
  const res = await requireLandlord();
  if ("error" in res) return res.error;
  const out = await applyLateFeesForOwner(res.user.id);
  return NextResponse.json(out);
}
