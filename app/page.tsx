export default function Home() {
  return (
    <main className="mx-auto max-w-4xl p-8 space-y-6">
      <h1 className="text-4xl font-bold">Rent collection, late fees & tax-ready reports for small landlords.</h1>
      <p className="text-slate-600">The only app a landlord with 1–20 units needs — without the bloat.</p>
      <div className="flex gap-3">
        <a href="/signup" className="bg-blue-600 text-white px-4 py-2 rounded">Start free trial</a>
        <a href="/login" className="border px-4 py-2 rounded">Sign in</a>
      </div>
      <ul className="text-sm text-slate-700 space-y-1">
        <li>✓ ACH rent collection with auto late fees</li>
        <li>✓ Tenant portal & maintenance requests</li>
        <li>✓ Schedule-E-style expense export</li>
      </ul>
      <p className="text-xs text-slate-500">MVP. RentGrid demo build.</p>
    </main>
  );
}