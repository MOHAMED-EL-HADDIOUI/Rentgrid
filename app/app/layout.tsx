import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = (session.user as any)?.role;
  return (
    <div className="mx-auto max-w-6xl p-4">
      <nav className="flex gap-4 mb-6 text-sm">
        {role === "tenant" ? (
          <>
            <Link href="/app/tenant">My Home</Link>
            <Link href="/app/tenant/payments">Payments</Link>
            <Link href="/app/tenant/maintenance">Maintenance</Link>
          </>
        ) : (
          <>
            <Link href="/app/dashboard">Dashboard</Link>
            <Link href="/app/properties">Properties & Units</Link>
            <Link href="/app/tenants">Tenants</Link>
            <Link href="/app/payments">Payments</Link>
            <Link href="/app/expenses">Expenses</Link>
            <Link href="/app/maintenance">Maintenance</Link>
          </>
        )}
      </nav>
      {children}
    </div>
  );
}