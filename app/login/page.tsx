"use client";
import { getSession, signIn } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const params = useSearchParams();
  const router = useRouter();
  const registered = params.get("registered");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", { email: fd.get("email"), password: fd.get("password"), redirect: false });
    if (res?.ok) {
      const session = await getSession();
      const role = (session?.user as any)?.role;
      router.push(role === "tenant" ? "/app/tenant" : "/app/dashboard");
      router.refresh();
    } else setErr("Invalid credentials");
    setLoading(false);
  }
  return (
    <div className="mx-auto max-w-md mt-10 p-6 bg-white border rounded">
      <h1 className="text-2xl font-bold mb-4">Sign in</h1>
      {registered && <p className="text-green-600 text-sm mb-2">Account created. Sign in now.</p>}
      <form onSubmit={onSubmit} className="space-y-3">
        <input name="email" type="email" required placeholder="Email" className="w-full border p-2 rounded" />
        <input name="password" type="password" required placeholder="Password" className="w-full border p-2 rounded" />
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded">{loading ? "..." : "Sign in"}</button>
        {err && <p className="text-red-600 text-sm">{err}</p>}
      </form>
    </div>
  );
}