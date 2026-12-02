import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

process.env.DATABASE_URL = process.env.DATABASE_URL || "postgresql://test:test@127.0.0.1:1/test";
process.env.DIRECT_URL = process.env.DIRECT_URL || "postgresql://test:test@127.0.0.1:1/test";

let passed = 0;

function runCheck(name: string, fn: () => void | Promise<void>): Promise<void> {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`PASS [${passed}] ${name}`);
    });
}

async function main() {
  const { loadWorkerConfigFromEnv, validateWorkerProductionEnv } = await import(
    "../app/workers/optimization.worker"
  );
  const healthModule = await import("../app/routes/health");
  const prismaModule = await import("../app/db.server");
  const prisma = prismaModule.default as unknown as {
    $queryRaw: (...args: unknown[]) => Promise<unknown>;
  };

  await runCheck("validateWorkerProductionEnv rejects missing/placeholder production env vars and accepts valid staging config", () => {
    assert.doesNotThrow(() =>
      validateWorkerProductionEnv({ NODE_ENV: "development" } as NodeJS.ProcessEnv)
    );

    assert.throws(
      () =>
        validateWorkerProductionEnv({
          NODE_ENV: "production",
          DATABASE_URL: "",
          SHOPIFY_API_KEY: "dummy_api_key_for_testing",
          SHOPIFY_API_SECRET: "secret",
          SHOPIFY_APP_URL: "http://not-https.example.com",
        } as NodeJS.ProcessEnv),
      /DATABASE_URL, SHOPIFY_API_KEY, SHOPIFY_APP_URL/
    );

    assert.doesNotThrow(() =>
      validateWorkerProductionEnv({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://user:pass@ep-staging-pooler.us-east-2.aws.neon.tech/db",
        SHOPIFY_API_KEY: "real-staging-client-id",
        SHOPIFY_API_SECRET: "real-staging-secret",
        SHOPIFY_APP_URL: "https://shopify-image-optimizer-staging.onrender.com",
      } as NodeJS.ProcessEnv)
    );

    const cfg = loadWorkerConfigFromEnv({
      WORKER_CONCURRENCY: "4",
      WORKER_LEASE_DURATION_MS: "60000",
      WORKER_HEARTBEAT_INTERVAL_MS: "50000",
      WORKER_HEALTH_PORT: "0",
    } as NodeJS.ProcessEnv);
    assert.strictEqual(cfg.concurrency, 4);
    assert.strictEqual(cfg.heartbeatIntervalMs, 20000);
    assert.strictEqual(cfg.healthPort, 0);
  });

  await runCheck("/health returns security headers on 200 and sanitizes logged errors on 503", async () => {
    const origQueryRaw = prisma.$queryRaw;
    const origConsoleError = console.error;
    const capturedLogs: string[] = [];

    try {
      prisma.$queryRaw = async () => [{ "?column?": 1 }];
      const okRes = await healthModule.loader();
      assert.strictEqual(okRes.status, 200);
      assert.strictEqual(okRes.headers.get("X-Content-Type-Options"), "nosniff");
      assert.ok((okRes.headers.get("Cache-Control") || "").includes("no-store"));
      const okJson = (await okRes.json()) as { status: string; services: { database: { status: string } } };
      assert.strictEqual(okJson.status, "healthy");
      assert.strictEqual(okJson.services.database.status, "connected");

      console.error = (...args: unknown[]) => {
        capturedLogs.push(args.map((a) => String(a)).join(" "));
      };
      prisma.$queryRaw = async () => {
        throw new Error("connect ECONNREFUSED postgresql://owner:secretpass123@ep-shy-leaf-axbe5lhf.neon.tech/db");
      };
      const failRes = await healthModule.loader();
      assert.strictEqual(failRes.status, 503);
      assert.strictEqual(failRes.headers.get("X-Content-Type-Options"), "nosniff");
      assert.ok((failRes.headers.get("Cache-Control") || "").includes("no-store"));
      assert.ok(capturedLogs.length > 0 && !capturedLogs[0].includes("secretpass123"), "Health log must redact DB credentials");
    } finally {
      prisma.$queryRaw = origQueryRaw;
      console.error = origConsoleError;
    }
  });

  await runCheck("shopify.app.staging.toml registers all webhook routes including app_subscriptions/update", () => {
    const root = process.cwd();
    const stagingToml = fs.readFileSync(path.join(root, "shopify.app.staging.toml"), "utf8");
    const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");

    assert.ok(stagingToml.includes("/webhooks/app_subscriptions/update"));
    assert.ok(stagingToml.includes('topics = [ "app_subscriptions/update" ]'));
    assert.ok(envExample.includes("WORKER_CONCURRENCY=2"));
    assert.ok(envExample.includes("SHOPIFY_BILLING_TEST=true"));
    assert.ok(envExample.includes("ALLOW_TEST_LOOPBACK=false"));
  });

  console.log(`\nALL PART 44 STAGING GATE TESTS PASSED (${passed}/${passed})`);
}

void main();
