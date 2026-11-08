"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function MaintenancePage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [desc, setDesc] = useState("");
  async function load() {
    const r = await fetch("/api/maintenance");
    if (r.status === 403) { router.replace("/app/tenant/maintenance"); return; }
    if (r.ok) setItems(await r.json());
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function add(e: React.FormEvent) { e.preventDefault(); await fetch("/api/maintenance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ description: desc }) }); setDesc(""); load(); }
  async function setStatus(id: string, status: string) { await fetch("/api/maintenance", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) }); load(); }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Maintenance</h1>
      <form onSubmit={add} className="flex gap-2">
        <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Maintenance request..." className="border p-2 rounded flex-1" />
        <button className="bg-blue-600 text-white px-4 rounded">Submit</button>
      </form>
      <ul className="space-y-2">
        {items.map(r => (
          <li key={r.id} className="bg-white border rounded p-3 flex justify-between text-sm">
            <span>{r.description}</span>
            <select value={r.status} onChange={e => setStatus(r.id, e.target.value)} className="border rounded px-2">
              <option>submitted</option><option>scheduled</option><option>done</option><option>invoiced</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}