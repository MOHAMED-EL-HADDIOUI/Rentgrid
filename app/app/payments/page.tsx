"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { money } from "@/lib/format";

type Payment = {
  id: string;
  kind?: string;
  amount: number;
  status: string;
  method: string;
  dueDate: string;
  paidAt?: string | null;
  note?: string | null;
  tenant?: { email?: string | null; name?: string | null };
  unit?: { label: string };
  property?: { name: string };
};

export default function PaymentsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Payment[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [form, setForm] = useState({
    leaseKey: "",
    amount: "",
    dueDate: new Date().toISOString().slice(0, 10),
    method: "manual",
    status: "paid",
  });
  const [error, setError] = useState("");

  async function load() {
    const [p, t] = await Promise.all([fetch("/api/payments"), fetch("/api/tenants")]);
    if (p.ok) setItems(await p.json());
    if (t.status === 403) { router.replace("/app/tenant/payments"); return; }
    if (t.ok) setLeases(await t.json());
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const [unitId, tenantId] = form.leaseKey.split("|");
    if (!unitId || !tenantId) { setError("Select a tenant/lease"); return; }
    const r = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unitId, tenantId, amount: form.amount, dueDate: form.dueDate, method: form.method, status: form.status }),
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      setError(data.error || "Failed to record payment");
      return;
    }
    setForm({ ...form, leaseKey: "", amount: "" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Payments</h1>
        <button onClick={async () => { await fetch("/api/late-fees", { method: "POST" }); load(); }} className="border px-3 py-1 rounded text-sm">Apply late fees</button>
      </div>
      <form onSubmit={add} className="grid grid-cols-6 gap-2">
        <select value={form.leaseKey} onChange={e => setForm({ ...form, leaseKey: e.target.value })} className="border p-2 rounded col-span-2" required>
          <option value="">Tenant / Unit</option>
          {leases.map((l: any) => (
            <option key={l.id} value={`${l.unitId}|${l.tenantId}`}>{l.tenant?.email} — {l.property?.name} {l.unit?.label}</option>
          ))}
        </select>
        <input value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="Amount USD" className="border p-2 rounded" required />
        <input value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} type="date" className="border p-2 rounded" required />
        <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="border p-2 rounded">
          <option value="paid">paid</option>
          <option value="pending">pending</option>
          <option value="failed">failed</option>
        </select>
        <button className="bg-green-600 text-white rounded">Record</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <ul className="bg-white border rounded divide-y">
        {items.map(p => (
          <li key={p.id} className="p-3 text-sm flex justify-between">
            <span>{p.tenant?.email || p.tenant?.name} — {p.property?.name} {p.unit?.label} — {p.kind || "rent"} — due {String(p.dueDate).slice(0, 10)} — {p.status} ({p.method}){p.note ? ` — ${p.note}` : ""}</span>
            <span className="font-mono">{money(p.amount)}</span>
          </li>
        ))}
        {!items.length && <li className="p-3 text-sm text-slate-500">No payments recorded yet.</li>}
      </ul>
    </div>
  );
}
