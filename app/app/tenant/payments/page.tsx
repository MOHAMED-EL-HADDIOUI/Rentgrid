"use client";
import { useEffect, useState } from "react";
import { money } from "@/lib/format";

export default function TenantPaymentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  async function load() { const r = await fetch("/api/payments"); if (r.ok) setItems(await r.json()); }
  useEffect(() => { load(); }, []);
  async function pay(paymentId: string) {
    setMsg("");
    const r = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId }) });
    const data = await r.json().catch(() => ({}));
    if (r.ok && data.url) { window.location.href = data.url; return; }
    setMsg(data.error || "Payment unavailable");
  }
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Payments</h1>
      {msg && <p className="text-sm text-amber-700">{msg}</p>}
      <ul className="bg-white border rounded divide-y">
        {items.map((p) => (
          <li key={p.id} className="p-3 text-sm flex justify-between items-center gap-3">
            <span>{p.property?.name} {p.unit?.label} — {p.kind || "rent"} — due {String(p.dueDate).slice(0, 10)} — {p.status} ({p.method})</span>
            <span className="flex items-center gap-2">
              <span className="font-mono">{money(p.amount)}</span>
              {p.status !== "paid" && <button onClick={() => pay(p.id)} className="text-blue-600 underline">Pay</button>}
            </span>
          </li>
        ))}
        {!items.length && <li className="p-3 text-sm text-slate-500">No payments yet.</li>}
      </ul>
    </div>
  );
}
