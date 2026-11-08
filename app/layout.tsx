import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";

export const metadata: Metadata = { title: "RentGrid – Rental Management SaaS for Small Landlords", description: "Rent collection, late fees, maintenance, and tax-ready expense reports." };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
            <Link href="/" className="font-bold text-lg text-blue-700">RentGrid</Link>
            <div className="space-x-4 text-sm">
              {session?.user ? (
                <>
                  <Link href="/app/dashboard">Dashboard</Link>
                  <Link href="/api/auth/signout">Sign out</Link>
                </>
              ) : (
                <>
                  <Link href="/login">Sign in</Link>
                  <Link href="/signup" className="px-3 py-1 bg-blue-600 text-white rounded">Start free</Link>
                </>
              )}
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}