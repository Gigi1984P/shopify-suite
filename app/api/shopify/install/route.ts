import { NextResponse } from "next/server";

/**
 * Shopify OAuth Start
 * GET /api/auth?shop=example.myshopify.com
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shop = searchParams.get("shop");

  if (!shop || !shop.endsWith(".myshopify.com")) {
    return NextResponse.json({ error: "Invalid shop domain" }, { status: 400 });
  }

  const apiKey = process.env.SHOPIFY_API_KEY;
  const appUrl = process.env.SHOPIFY_APP_URL;

  if (!apiKey || !appUrl) {
    return NextResponse.json({ error: "Missing Shopify config" }, { status: 500 });
  }

  const scopes = [
    "read_products",
    "write_products",
    "read_orders",
    "read_customers",
    "read_inventory",
  ].join(",");

  const redirectUri = `${appUrl}/api/auth/callback`;
  const state = crypto.randomUUID();

  // Store state in cookie for verification
  const oauthUrl = `https://${shop}/admin/oauth/authorize?client_id=${apiKey}&scope=${scopes}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&state=${state}`;

  const response = NextResponse.redirect(oauthUrl);
  response.cookies.set("shopify_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes
  });
  response.cookies.set("shopify_oauth_shop", shop, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
  });

  return response;
}
