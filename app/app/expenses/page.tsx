"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { money } from "@/lib/format";

type Expense = { id: string; category: string; amount: number; date: string; description?: string; receiptUrl?: string | null; property: { name: string } };
export default function ExpensesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Expense[]>([]);
  const [props, setProps] = useState<any[]>([]);
  const [form, setForm] = useState({ propertyId: "", category: "Repairs", amount: "", date: new Date().toISOString().slice(0, 10), description: "" });
  const cats = ["Advertising","Auto and Travel","Cleaning and Maintenance","Commissions","Insurance","Legal and Other Professional Fees","Management Fees","Mortgage Interest Paid to Banks","Other Interest","Repairs","Supplies","Taxes","Utilities","Depreciation","Other"];
  async function load() {
    const [e, p] = await Promise.all([fetch("/api/expenses"), fetch("/api/properties")]);
    if (e.status === 403 || p.status === 403) { router.replace("/app/tenant"); return; }
    if (e.ok) setItems(await e.json());
    if (p.ok) setProps(await p.json());
  }
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("amount", String(form.amount));
    const r = await fetch("/api/expenses", { method: "POST", body: fd });
    if (r.ok) { setForm({ ...form, amount: "", description: "" }); (e.currentTarget as HTMLFormElement).reset(); }
    load();
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expenses (Schedule-E style)</h1>
        <a href="/api/tax-report" className="bg-blue-600 text-white px-3 py-1 rounded text-sm">Download CSV</a>
      </div>
      <form onSubmit={add} className="grid grid-cols-7 gap-2">
        <select name="propertyId" value={form.propertyId} onChange={e => setForm({ ...form, propertyId: e.target.value })} className="border p-2 rounded" required>
          <option value="">Property</option>
          {props.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select name="category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="border p-2 rounded">
          {cats.map(c => <option key={c}>{c}</option>)}
        </select>
        <input name="amount" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="Amount USD" className="border p-2 rounded" required />
        <input name="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} type="date" className="border p-2 rounded" required />
        <input name="description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="border p-2 rounded" />
        <input name="receipt" type="file" accept="image/*,.pdf" className="border p-2 rounded text-xs" />
        <button className="bg-green-600 text-white rounded">Add</button>
      </form>
      <ul className="bg-white border rounded divide-y">
        {items.map(e => (
          <li key={e.id} className="p-3 flex justify-between text-sm">
            <span>{e.property?.name} — {e.category} — {e.description}{e.receiptUrl ? <> — <a className="text-blue-600 underline" href={e.receiptUrl} target="_blank">receipt</a></> : ""}</span>
            <span className="font-mono">{money(e.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}