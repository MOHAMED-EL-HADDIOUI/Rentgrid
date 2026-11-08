import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 501 });
  }
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "missing signature" }, { status: 400 });
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e: any) {
    return NextResponse.json({ error: `bad signature: ${e?.message || "invalid"}` }, { status: 400 });
  }
  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const paymentId = s.metadata?.paymentId;
    if (paymentId) {
      await prisma.payment.updateMany({ where: { id: paymentId, status: { not: "paid" } }, data: { status: "paid", paidAt: new Date(), method: "stripe_ach", chargeExternalId: s.id } });
    } else if (s.id) {
      await prisma.payment.updateMany({ where: { chargeExternalId: s.id, status: { not: "paid" } }, data: { status: "paid", paidAt: new Date(), method: "stripe_ach" } });
    }
  }
  if (event.type === "checkout.session.expired" || event.type === "payment_intent.payment_failed") {
    const obj: any = event.data.object;
    const paymentId = obj.metadata?.paymentId;
    if (paymentId) await prisma.payment.updateMany({ where: { id: paymentId, status: "pending" }, data: { status: "failed" } });
  }
  return NextResponse.json({ received: true });
}
