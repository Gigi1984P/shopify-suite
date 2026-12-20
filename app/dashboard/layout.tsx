import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  
  if (!token) {
    redirect("/login");
  }

  const payload = await verifyToken(token);
  if (!payload) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-14 items-center">
            <a href="/" className="font-bold text-lg text-gray-900">
              Shopify Suite
            </a>
            <div className="flex items-center gap-6 text-sm">
              <a href="/dashboard" className="text-gray-600 hover:text-gray-900">
                Dashboard
              </a>
              <a href="/dashboard/shops" className="text-gray-600 hover:text-gray-900">
                Shops
              </a>
              <span className="text-gray-400">{payload.email}</span>
              <LogoutButton />
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

function LogoutButton() {
  return (
    <form
      action="/api/auth/me"
      method="DELETE"
      className="inline"
    >
      <button
        type="submit"
        className="text-gray-600 hover:text-gray-900 text-sm"
      >
        Abmelden
      </button>
    </form>
  );
}
