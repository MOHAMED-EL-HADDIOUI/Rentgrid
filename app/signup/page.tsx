"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), password: fd.get("password") }) });
    if (res.ok) {
      router.push("/login?registered=1");
    } else {
      const j = await res.json().catch(() => ({}));
      setErr(j?.error || "Signup failed");
    }
    setLoading(false);
  }
  return (
    <div className="mx-auto max-w-md mt-10 p-6 bg-white border rounded">
      <h1 className="text-2xl font-bold mb-4">Start free</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="name" placeholder="Your name" className="w-full border p-2 rounded" />
        <input name="email" type="email" required placeholder="Email" className="w-full border p-2 rounded" />
        <input name="password" type="password" required placeholder="Password" className="w-full border p-2 rounded" />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded">{loading ? "..." : "Create account"}</button>
        {err && <p className="text-red-600 text-sm">{err}</p>}
      </form>
    </div>
  );
}