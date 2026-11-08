import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";

export async function POST(req: Request) {
  const res = await requireUser();
  if ("error" in res) return res.error;
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "Stripe not configured (set STRIPE_SECRET_KEY)" }, { status: 501 });
  const { paymentId } = await req.json().catch(() => ({}));
  if (!paymentId) return NextResponse.json({ error: "paymentId required" }, { status: 400 });
  const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { tenant: true, unit: { include: { property: true } } } });
  if (!payment) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (res.user.role === "tenant" && payment.tenantId !== res.user.id) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (res.user.role === "landlord" && payment.unit.property.ownerId !== res.user.id) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (payment.status === "paid") return NextResponse.json({ error: "already paid" }, { status: 400 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["us_bank_account", "card"],
    line_items: [{ price_data: { currency: "usd", product_data: { name: `RentGrid ${payment.kind === "late_fee" ? "Late fee" : "Rent"} - ${payment.unit.property.name} ${payment.unit.label}` }, unit_amount: payment.amount }, quantity: 1 }],
    customer_email: payment.tenant.email || undefined,
    metadata: { paymentId: payment.id, tenantId: payment.tenantId, unitId: payment.unitId },
    success_url: `${origin}/app/${res.user.role === "tenant" ? "tenant/payments" : "payments"}?stripe=success`,
    cancel_url: `${origin}/app/${res.user.role === "tenant" ? "tenant/payments" : "payments"}?stripe=cancel`,
  });
  if (session.id) await prisma.payment.update({ where: { id: payment.id }, data: { chargeExternalId: session.id, method: "stripe_ach" } });
  return NextResponse.json({ url: session.url });
}
