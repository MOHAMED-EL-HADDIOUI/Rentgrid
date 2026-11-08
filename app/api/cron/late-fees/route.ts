import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { applyLateFeesForOwner } from "@/lib/lateFees";
import { sendMail } from "@/lib/notify";

export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const owners = await prisma.user.findMany({ where: { role: "landlord" }, select: { id: true } });
  let created = 0;
  for (const o of owners) created += (await applyLateFeesForOwner(o.id)).created;
  if (created > 0) await sendMail({ to: process.env.MAIL_FROM?.match(/<([^>]+)>/)?.[1] || "noreply@example.com", subject: "RentGrid late fees applied", text: `Cron applied ${created} late fee(s) across ${owners.length} landlord account(s).` }).catch(() => null);
  return NextResponse.json({ ok: true, owners: owners.length, created });
}
