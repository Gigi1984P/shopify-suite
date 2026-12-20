import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

/**
 * Shopify OAuth Callback
 * GET /api/shopify/callback?code=...&state=...&shop=...
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const shop = searchParams.get("shop");
  const hmac = searchParams.get("hmac");

  // Verify cookies
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((c) => {
      const [k, ...v] = c.split("=");
      return [k, v.join("=")];
    })
  );

  if (!code || !state || !shop) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  if (cookies.shopify_oauth_state !== state) {
    return NextResponse.json({ error: "Invalid state" }, { status: 403 });
  }

  if (!shop.endsWith(".myshopify.com")) {
    return NextResponse.json({ error: "Invalid shop" }, { status: 400 });
  }

  const apiKey = process.env.SHOPIFY_API_KEY;
  const apiSecret = process.env.SHOPIFY_API_SECRET;

  if (!apiKey || !apiSecret) {
    return NextResponse.json({ error: "Missing Shopify credentials" }, { status: 500 });
  }

  // Exchange code for access token
  const tokenUrl = `https://${shop}/admin/oauth/access_token`;
  const tokenResponse = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: apiKey,
      client_secret: apiSecret,
      code,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    return NextResponse.json(
      { error: "Token exchange failed", details: error },
      { status: 500 }
    );
  }

  const tokenData = await tokenResponse.json();
  const accessToken = tokenData.access_token;

  // Fetch shop info
  const shopResponse = await fetch(`https://${shop}/admin/api/2024-01/shop.json`, {
    headers: {
      "X-Shopify-Access-Token": accessToken,
    },
  });

  let shopInfo = null;
  if (shopResponse.ok) {
    const shopData = await shopResponse.json();
    shopInfo = shopData.shop;
  }

  // Get current user
  const user = await getUserFromRequest(request);

  // Upsert shop in database
  await prisma.shop.upsert({
    where: { domain: shop },
    create: {
      shopifyId: shopInfo?.id?.toString() || shop,
      domain: shop,
      name: shopInfo?.name || shop,
      email: shopInfo?.email || null,
      plan: shopInfo?.plan_name || null,
      currency: shopInfo?.currency || null,
      timezone: shopInfo?.iana_timezone || null,
      accessToken,
      isActive: true,
      userId: user?.id || null,
    },
    update: {
      name: shopInfo?.name || undefined,
      email: shopInfo?.email || undefined,
      plan: shopInfo?.plan_name || undefined,
      currency: shopInfo?.currency || undefined,
      timezone: shopInfo?.iana_timezone || undefined,
      accessToken,
      isActive: true,
    },
  });

  // Clear oauth cookies
  const response = NextResponse.redirect("/dashboard");
  response.cookies.delete("shopify_oauth_state");
  response.cookies.delete("shopify_oauth_shop");

  return response;
}
