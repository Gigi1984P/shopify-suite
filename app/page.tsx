export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight">
          Shopify Suite
        </h1>
        <p className="text-lg text-gray-600">
          Dashboard & Management für Shopify-Shops
        </p>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card title="Produkte" desc="Verwalte Katalog & Inventar" />
          <Card title="Bestellungen" desc="Übersicht & Fulfillment" />
          <Card title="Analytics" desc="Umsatz & KPI-Tracking" />
        </div>
      </div>
    </main>
  );
}

function Card({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </div>
  );
}
