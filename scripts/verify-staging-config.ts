import fs from "node:fs";
import path from "node:path";

interface GateCheckResult {
  name: string;
  status: "PASS" | "BLOCKER";
  detail: string;
}

const results: GateCheckResult[] = [];

function recordPass(name: string, detail: string): void {
  results.push({ name, status: "PASS", detail });
  console.log(`PASS    [${name}] ${detail}`);
}

function recordBlocker(name: string, detail: string): void {
  results.push({ name, status: "BLOCKER", detail });
  console.log(`BLOCKER [${name}] ${detail}`);
}

function parseStagingDbHostSanitized(rawValue: string | undefined): {
  present: boolean;
  valid: boolean;
  isStagingEndpoint: boolean;
  isPooler: boolean;
  isBaselineEndpoint: boolean;
} {
  const trimmed = rawValue?.trim() || "";
  if (!trimmed) {
    return {
      present: false,
      valid: false,
      isStagingEndpoint: false,
      isPooler: false,
      isBaselineEndpoint: false,
    };
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return {
      present: true,
      valid: parsed.protocol === "postgresql:" || parsed.protocol === "postgres:",
      isStagingEndpoint: host.includes("ep-shy-leaf-axbe5lhf"),
      isPooler: host.includes("-pooler"),
      isBaselineEndpoint: host.includes("ep-super-term-axa4tszu"),
    };
  } catch {
    return {
      present: true,
      valid: false,
      isStagingEndpoint: false,
      isPooler: false,
      isBaselineEndpoint: false,
    };
  }
}

function main(): void {
  const root = process.cwd();
  const strict = process.argv.includes("--strict");

  console.log("=== Part 44 Staging Configuration & Readiness Gate Check ===\n");

  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as {
    scripts?: Record<string, string>;
    engines?: Record<string, string>;
  };

  const requiredScripts = ["build", "build:worker", "start", "worker:start", "setup", "typecheck", "lint"];
  const missingScripts = requiredScripts.filter((s) => !pkg.scripts?.[s]);
  if (missingScripts.length === 0) {
    recordPass("package.json", `All required scripts defined (node engine: ${pkg.engines?.node || "unset"})`);
  } else {
    recordBlocker("package.json", `Missing scripts: ${missingScripts.join(", ")}`);
  }

  const renderYaml = fs.readFileSync(path.join(root, "render.yaml"), "utf8");
  const webIdx = renderYaml.indexOf("name: shopify-image-optimizer-staging");
  const workerIdx = renderYaml.indexOf("name: shopify-image-optimizer-worker-staging");
  const webSection = webIdx >= 0 && workerIdx > webIdx ? renderYaml.slice(webIdx, workerIdx) : renderYaml;
  const workerSection = workerIdx >= 0 ? renderYaml.slice(workerIdx) : "";

  const renderChecks: Array<[string, boolean]> = [
    ["web service named shopify-image-optimizer-staging", webIdx >= 0],
    ["web branch=develop", /branch:\s*develop/.test(webSection)],
    ["web startCommand runs setup && start", /startCommand:\s*npm run setup && npm run start/.test(webSection)],
    ["web healthCheckPath=/health", /healthCheckPath:\s*\/health/.test(webSection)],
    ["web SHOPIFY_BILLING_TEST=true", /SHOPIFY_BILLING_TEST[\s\S]{0,60}value:\s*"true"/.test(webSection)],
    ["web ALLOW_TEST_LOOPBACK=false", /ALLOW_TEST_LOOPBACK[\s\S]{0,60}value:\s*"false"/.test(webSection)],
    ["worker service named shopify-image-optimizer-worker-staging", workerIdx >= 0],
    ["worker type=worker", /type:\s*worker/.test(renderYaml.slice(Math.max(0, workerIdx - 40), workerIdx + 40))],
    ["worker branch=develop", /branch:\s*develop/.test(workerSection)],
    ["worker startCommand=npm run worker:start", /startCommand:\s*npm run worker:start/.test(workerSection)],
    ["worker SHOPIFY_BILLING_TEST=true", /SHOPIFY_BILLING_TEST[\s\S]{0,60}value:\s*"true"/.test(workerSection)],
    ["worker ALLOW_TEST_LOOPBACK=false", /ALLOW_TEST_LOOPBACK[\s\S]{0,60}value:\s*"false"/.test(workerSection)],
  ];

  const failedRender = renderChecks.filter(([, ok]) => !ok).map(([label]) => label);
  if (failedRender.length === 0) {
    recordPass("render.yaml", "Staging web and worker Blueprint definitions and safeguards verified");
  } else {
    recordBlocker("render.yaml", `Blueprint gaps: ${failedRender.join("; ")}`);
  }

  const dockerfile = fs.readFileSync(path.join(root, "Dockerfile"), "utf8");
  if (dockerfile.includes("FROM node:22") && dockerfile.includes('CMD ["npm", "run", "docker-start"]')) {
    recordPass("Dockerfile", "Node 22 image + production docker-start verified");
  } else {
    recordBlocker("Dockerfile", "Missing expected Node 22 base or docker-start command");
  }

  const stagingToml = fs.readFileSync(path.join(root, "shopify.app.staging.toml"), "utf8");
  const routeFiles = fs.readdirSync(path.join(root, "app/routes")).filter((f) => f.startsWith("webhooks.") && f.endsWith(".tsx"));
  const expectedWebhookPaths = routeFiles.map((file) => {
    const bare = file.replace(/^webhooks\./, "").replace(/\.tsx$/, "");
    return `/webhooks/${bare.replace(/\./g, "/")}`;
  });
  const missingWebhookRoutes = expectedWebhookPaths.filter((uri) => !stagingToml.includes(uri));
  if (missingWebhookRoutes.length === 0) {
    recordPass("staging-webhooks", `All ${expectedWebhookPaths.length} implemented webhook routes mapped in shopify.app.staging.toml`);
  } else {
    recordBlocker("staging-webhooks", `Unregistered webhook routes in staging TOML: ${missingWebhookRoutes.join(", ")}`);
  }

  const hasTomlPlaceholders =
    stagingToml.includes("<YOUR_STAGING_CLIENT_ID>") || stagingToml.includes("<YOUR_STAGING_DOMAIN>");
  if (hasTomlPlaceholders) {
    recordBlocker(
      "shopify.app.staging.toml",
      "Contains owner placeholders (<YOUR_STAGING_CLIENT_ID> / <YOUR_STAGING_DOMAIN>) awaiting Partner staging app & Render URL"
    );
  } else {
    recordPass("shopify.app.staging.toml", "Staging client_id, application_url, and redirect_urls populated");
  }

  const schemaSrc = fs.readFileSync(path.join(root, "prisma/schema.prisma"), "utf8");
  const migrationDirs = fs
    .readdirSync(path.join(root, "prisma/migrations"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  const prodDocsDir = path.join(root, "docs/production");
  const draftSqlCount = fs
    .readdirSync(prodDocsDir)
    .filter((f) => f.endsWith("_MIGRATION_DRAFT.sql")).length;

  const schemaDeclaresWorkerLease = schemaSrc.includes("leaseToken") && schemaSrc.includes("BillingEvent");
  if (migrationDirs.length <= 2 && draftSqlCount > 0 && !schemaDeclaresWorkerLease) {
    recordBlocker(
      "prisma-migrations",
      `Only ${migrationDirs.length} checked-in migrations exist while ${draftSqlCount} SQL migration drafts (Parts 38/39/42) and schema additions remain unapplied`
    );
  } else {
    recordPass("prisma-migrations", `Checked-in migrations: ${migrationDirs.length}`);
  }

  const pooledCheck = parseStagingDbHostSanitized(process.env.STAGING_DATABASE_URL);
  const directCheck = parseStagingDbHostSanitized(process.env.STAGING_DIRECT_URL);
  if (
    pooledCheck.valid &&
    pooledCheck.isStagingEndpoint &&
    pooledCheck.isPooler &&
    !pooledCheck.isBaselineEndpoint &&
    directCheck.valid &&
    directCheck.isStagingEndpoint &&
    !directCheck.isPooler &&
    !directCheck.isBaselineEndpoint
  ) {
    recordPass("staging-db-env", "Process STAGING_DATABASE_URL / STAGING_DIRECT_URL target ep-shy-leaf-axbe5lhf (isolated from baseline)");
  } else {
    recordBlocker(
      "staging-db-env",
      "Valid STAGING_DATABASE_URL / STAGING_DIRECT_URL not present in current shell (target ep-shy-leaf-axbe5lhf read-only inspection still required)"
    );
  }

  const blockerCount = results.filter((r) => r.status === "BLOCKER").length;
  console.log(`\nSummary: ${results.length - blockerCount} passed, ${blockerCount} owner/deployment blocker(s)`);

  if (strict && blockerCount > 0) {
    process.exit(1);
  }
}

main();
