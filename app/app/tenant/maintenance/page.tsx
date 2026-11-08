"use client";
import { useEffect, useState } from "react";

export default function TenantMaintenancePage() {
  const [items, setItems] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [form, setForm] = useState({ unitId: "", description: "" });
  const [error, setError] = useState("");

  async function load() {
    const [m, l] = await Promise.all([fetch("/api/maintenance"), fetch("/api/leases")]);
    if (m.ok) setItems(await m.json());
    if (l.ok) {
      const data = await l.json();
      setLeases(data);
      if (!form.unitId && data[0]?.unitId) setForm((f) => ({ ...f, unitId: data[0].unitId }));
    }
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/maintenance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      setError(data.error || "Failed to submit");
      return;
    }
    setForm({ ...form, description: "" });
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Maintenance Requests</h1>
      <form onSubmit={add} className="flex gap-2">
        <select value={form.unitId} onChange={e => setForm({ ...form, unitId: e.target.value })} className="border p-2 rounded" required>
          <option value="">Unit</option>
          {leases.map((l) => <option key={l.id} value={l.unitId}>{l.unit?.property?.name} {l.unit?.label}</option>)}
        </select>
        <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue" className="border p-2 rounded flex-1" required />
        <button className="bg-blue-600 text-white px-4 rounded">Submit</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <ul className="space-y-2">
        {items.map((r) => (
          <li key={r.id} className="bg-white border rounded p-3 flex justify-between text-sm">
            <span>{r.description}</span>
            <span className="text-slate-600">{r.status}</span>
          </li>
        ))}
        {!items.length && <li className="text-sm text-slate-500">No requests yet.</li>}
      </ul>
    </div>
  );
}
