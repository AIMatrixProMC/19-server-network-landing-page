import { NextResponse } from "next/server";
import { getStatus, NETWORK } from "@/lib/servers";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      network: NETWORK.name,
      updatedAt: new Date().toISOString(),
      servers: getStatus(),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=10, stale-while-revalidate=30",
      },
    },
  );
}
