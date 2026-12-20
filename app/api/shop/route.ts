import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

/**
 * GET /api/shop
 * List connected shops
 */
export async function GET() {
  const shops = await prisma.shop.findMany({
    select: {
      id: true,
      domain: true,
      name: true,
      plan: true,
      currency: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ shops });
}
