"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Unit = { id: string; label: string; rent: number };
type Prop = { id: string; name: string; address: string; units: Unit[] };

export default function PropertiesPage() {
  const router = useRouter();
  const [props, setProps] = useState<Prop[]>([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [unitLabel, setUnitLabel] = useState("");
  const [unitRent, setUnitRent] = useState("");
  const [activeProp, setActiveProp] = useState<string>("");
  async function load() {
    const r = await fetch("/api/properties");
    if (r.status === 403) { router.replace("/app/tenant"); return; }
    if (r.ok) setProps(await r.json());
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function addProp(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/properties", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, address }) });
    setName(""); setAddress(""); load();
  }
  async function addUnit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/units", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propertyId: activeProp, label: unitLabel, rent: Number(unitRent) }) });
    setUnitLabel(""); setUnitRent(""); setActiveProp(""); load();
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Properties & Units</h1>
      <form onSubmit={addProp} className="flex gap-2">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Property name" className="border p-2 rounded" />
        <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Address" className="border p-2 rounded flex-1" />
        <button className="bg-blue-600 text-white px-4 rounded">Add property</button>
      </form>
      <div className="space-y-4">
        {props.map(p => (
          <div key={p.id} className="bg-white border rounded p-4">
            <div className="font-bold">{p.name} <span className="text-slate-500 text-sm">{p.address}</span></div>
            <ul className="mt-2 space-y-1 text-sm">
              {p.units.map(u => <li key={u.id}>{u.label} — ${(u.rent / 100).toFixed(2)}/mo</li>)}
            </ul>
            <form onSubmit={activeProp === p.id ? addUnit : (e => { e.preventDefault(); setActiveProp(p.id); })} className="flex gap-2 mt-2">
              {activeProp === p.id ? (
                <>
                  <input value={unitLabel} onChange={e => setUnitLabel(e.target.value)} placeholder="Unit label" className="border p-2 rounded" />
                  <input value={unitRent} onChange={e => setUnitRent(e.target.value)} placeholder="Rent (USD)" className="border p-2 rounded" />
                  <button className="bg-green-600 text-white px-3 rounded">Add unit</button>
                </>
              ) : (
                <button type="button" onClick={() => setActiveProp(p.id)} className="text-blue-600 text-sm">+ add unit</button>
              )}
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}