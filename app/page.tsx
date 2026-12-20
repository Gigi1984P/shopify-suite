export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-8">
      <div className="max-w-xl text-center space-y-8">
        <div className="space-y-2">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900">
            Shopify Suite
          </h1>
          <p className="text-lg text-gray-600">
            Verwalte alle deine Shopify-Shops an einem Ort
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Shop verbinden</h2>
            <p className="text-sm text-gray-500">
              Gib deine Shopify-Domain ein, um loszulegen
            </p>
          </div>

          <ShopInstallForm />
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm text-gray-500">
          <div>
            <div className="font-semibold text-gray-900">Produkte</div>
            <div>Katalog syncen</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900">Bestellungen</div>
            <div>Übersicht & Analytics</div>
          </div>
          <div>
            <div className="font-semibold text-gray-900">Multi-Shop</div>
            <div>Alles im Blick</div>
          </div>
        </div>
      </div>
    </main>
  );
}

function ShopInstallForm() {
  return (
    <form
      action="/api/auth"
      method="GET"
      className="flex flex-col sm:flex-row gap-3"
    >
      <input
        type="text"
        name="shop"
        placeholder="dein-shop.myshopify.com"
        required
        pattern=".*\.myshopify\.com$"
        title="Bitte gültige Shopify-Domain eingeben (z.B. dein-shop.myshopify.com)"
        className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
      />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
      >
        Mit Shopify verbinden
      </button>
    </form>
  );
}
