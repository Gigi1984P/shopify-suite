import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function DashboardPage() {
  const shops = await prisma.shop.findMany({
    orderBy: { createdAt: "desc" },
  });

  const totalProducts = 0; // TODO: Count from DB
  const totalOrders = 0;   // TODO: Count from DB

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Übersicht deiner verbundenen Shops</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Verbundene Shops" value={shops.length.toString()} />
        <StatCard title="Produkte (gesamt)" value={totalProducts.toString()} />
        <StatCard title="Bestellungen (gesamt)" value={totalOrders.toString()} />
      </div>

      {/* Shops List */}
      <div className="bg-white rounded-xl border shadow-sm">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-900">Deine Shops</h2>
          <Link
            href="/"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            + Shop hinzufügen
          </Link>
        </div>

        {shops.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            <p className="mb-4">Noch keine Shops verbunden</p>
            <Link
              href="/"
              className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Ersten Shop verbinden
            </Link>
          </div>
        ) : (
          <div className="divide-y">
            {shops.map((shop) => (
              <div
                key={shop.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <div className="font-medium text-gray-900">
                    {shop.name || shop.domain}
                  </div>
                  <div className="text-sm text-gray-500">{shop.domain}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      shop.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {shop.isActive ? "Aktiv" : "Inaktiv"}
                  </span>
                  <span className="text-sm text-gray-500">
                    {shop.plan || "Unbekannter Plan"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border p-6 shadow-sm">
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{title}</div>
    </div>
  );
}
