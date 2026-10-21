import type { LoaderFunctionArgs } from "react-router";
import prisma from "../db.server";

const startTime = Date.now();

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  let dbStatus = "unknown";
  let dbLatencyMs = 0;

  try {
    const startDb = Date.now();
    // Safe connectivity query without exposing table structures or credentials
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - startDb;
    dbStatus = "connected";
  } catch (err: any) {
    dbStatus = "disconnected";
    console.error("[HealthCheck] Database check failed:", err?.message);
    return Response.json(
      {
        status: "unhealthy",
        uptimeSeconds,
        services: {
          database: {
            status: "disconnected",
          },
        },
      },
      { status: 503 }
    );
  }

  return Response.json(
    {
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptimeSeconds,
      services: {
        database: {
          status: dbStatus,
          latencyMs: dbLatencyMs,
        },
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    }
  );
};
