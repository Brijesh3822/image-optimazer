import prisma from "../db.server";
import { sanitizeErrorMessage } from "../utils/security.server";

const startTime = Date.now();

const HEALTH_RESPONSE_HEADERS = {
  "Cache-Control": "no-cache, no-store, must-revalidate",
  "X-Content-Type-Options": "nosniff",
};

export const loader = async () => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  let dbStatus = "unknown";
  let dbLatencyMs = 0;

  try {
    const startDb = Date.now();
    // Safe connectivity query without exposing table structures or credentials
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - startDb;
    dbStatus = "connected";
  } catch (err: unknown) {
    dbStatus = "disconnected";
    const rawMsg = err instanceof Error ? err.message : String(err);
    const safeMsg = sanitizeErrorMessage(rawMsg, "Database connectivity check failed");
    console.error("[HealthCheck] Database check failed:", safeMsg);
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
      {
        status: 503,
        headers: HEALTH_RESPONSE_HEADERS,
      }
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
      headers: HEALTH_RESPONSE_HEADERS,
    }
  );
};
