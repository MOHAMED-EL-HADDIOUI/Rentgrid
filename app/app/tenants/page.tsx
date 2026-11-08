"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function TenantsPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [props, setProps] = useState<any[]>([]);
  const [form, setForm] = useState({ email: "", name: "", unitId: "", rent: "", startDate: new Date().toISOString().slice(0, 10) });
  async function load() {
    const [t, p] = await Promise.all([fetch("/api/tenants"), fetch("/api/properties")]);
    if (t.status === 403 || p.status === 403) { router.replace("/app/tenant"); return; }
    if (t.ok) setItems(await t.json());
    if (p.ok) setProps(await p.json());
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const allUnits = props.flatMap((p: any) => p.units.map((u: any) => ({ ...u, propName: p.name })));
  async function add(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/tenants", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.email, name: form.name, unitId: form.unitId, rent: Number(form.rent), startDate: form.startDate }) });
    setForm({ email: "", name: "", unitId: "", rent: "", startDate: form.startDate });
    load();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tenants & Leases</h1>
      <form onSubmit={add} className="grid grid-cols-6 gap-2">
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Tenant name" className="border p-2 rounded" required />
        <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email" className="border p-2 rounded" required />
        <select value={form.unitId} onChange={e => setForm({ ...form, unitId: e.target.value })} className="border p-2 rounded" required>
          <option value="">Unit</option>
          {allUnits.map((u: any) => <option key={u.id} value={u.id}>{u.propName} — {u.label}</option>)}
        </select>
        <input value={form.rent} onChange={e => setForm({ ...form, rent: e.target.value })} placeholder="Rent USD" className="border p-2 rounded" required />
        <input value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} type="date" className="border p-2 rounded" />
        <button className="bg-green-600 text-white rounded">Add tenant</button>
      </form>
      <ul className="bg-white border rounded divide-y">
        {items.map((l: any) => (
          <li key={l.id} className="p-3 text-sm flex justify-between">
            <span>{l.tenant?.email} — {l.property?.name} {l.unit?.label}</span>
            <span className="font-mono">${(l.rent / 100).toFixed(2)}/mo</span>
          </li>
        ))}
      </ul>
    </div>
  );
}