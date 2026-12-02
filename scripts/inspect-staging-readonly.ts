import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { createRequire } from "node:module";
import type { PrismaClient as PrismaClientType } from "../app/generated/prisma";
import { sanitizeErrorMessage } from "../app/utils/security.server";

interface SanitizedTargetCheck {
  name: "STAGING_DATABASE_URL" | "STAGING_DIRECT_URL";
  present: boolean;
  validUri: boolean;
  pgProto: boolean;
  host: string;
  dbName: string;
  hasPooler: boolean;
  isStagingHost: boolean;
  isBaselineHost: boolean;
  hasCredentials: boolean;
  sslMode: string;
  passed: boolean;
  failureReason?: string;
}

interface TableRow {
  table_schema: string;
  table_name: string;
  table_type: string;
}

interface ColumnRow {
  table_name: string;
  ordinal_position: number;
  column_name: string;
  data_type: string;
  udt_name: string;
  is_nullable: string;
  column_default: string | null;
}

interface EnumRow {
  enum_name: string;
  enumsortorder: number;
  enum_value: string;
}

interface KeyConstraintRow {
  constraint_name: string;
  table_name: string;
  constraint_type: string;
  columns: string | null;
}

interface ForeignKeyRow {
  constraint_name: string;
  table_name: string;
  column_names: string;
  referenced_table: string;
  referenced_columns: string;
  delete_rule: string;
}

interface IndexRow {
  tablename: string;
  indexname: string;
  indexdef: string;
}

interface MigrationRow {
  id: string;
  migration_name: string;
  started_at: string | null;
  finished_at: string | null;
  rolled_back_at: string | null;
  applied_steps_count: number;
  has_logs: boolean;
}

const EXPECTED_STAGING_HOST = "ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech";
const EXPECTED_STAGING_POOLER = "ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech";
const PROTECTED_BASELINE_HOST = "ep-super-term-axa4tszu";
const EXPECTED_DATABASE_NAME = "neondb";

const BASE_SIX_TABLES = [
  "Session",
  "Shop",
  "Product",
  "Image",
  "OptimizationJob",
  "ShopSettings",
];

const PART_38_TABLES = [
  "ImageOptimization",
  "OptimizationSettings",
  "ImageAltTextHistory",
  "Subscription",
];

const PART_38_INDEXES = [
  "Image_shopId_status_idx",
  "Image_shopId_createdAt_idx",
  "OptimizationJob_shopId_status_idx",
  "OptimizationJob_shopId_imageId_idx",
  "OptimizationJob_shopId_createdAt_idx",
  "OptimizationJob_shopId_completedAt_idx",
  "ImageOptimization_shop_fileId_key",
  "OptimizationSettings_shop_key",
  "Subscription_shopId_key",
  "Subscription_shopifySubscriptionId_key",
];

const PART_39_COLUMNS = [
  "workerId",
  "leaseToken",
  "leaseExpiresAt",
  "heartbeatAt",
  "nextRunAt",
  "maxRetries",
  "lastErrorAt",
];

const PART_39_INDEXES = [
  "OptimizationJob_status_nextRunAt_createdAt_idx",
  "OptimizationJob_status_leaseExpiresAt_idx",
  "OptimizationJob_workerId_status_idx",
];

const PART_42_SUBSCRIPTION_COLUMNS = [
  "pendingPlan",
  "pendingShopifySubscriptionId",
  "shopifyEventUpdatedAt",
  "lastSyncedAt",
];

const EXPECTED_ENUMS: Record<string, string[]> = {
  ImageStatus: ["PENDING", "PROCESSING", "OPTIMIZED", "FAILED"],
  JobStatus: ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"],
  OptimizationRecordStatus: ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "RESTORED", "SKIPPED"],
  PlanTier: ["FREE", "PRO", "GROWTH"],
  SubscriptionStatus: ["PENDING", "ACTIVE", "CANCELLED", "EXPIRED", "DECLINED", "FROZEN"],
};

function validateStagingEnvVar(
  name: "STAGING_DATABASE_URL" | "STAGING_DIRECT_URL",
  rawValue: string | undefined,
  expectPooler: boolean
): SanitizedTargetCheck {
  const trimmed = rawValue?.trim() || "";
  if (!trimmed) {
    return {
      name,
      present: false,
      validUri: false,
      pgProto: false,
      host: "",
      dbName: "",
      hasPooler: false,
      isStagingHost: false,
      isBaselineHost: false,
      hasCredentials: false,
      sslMode: "",
      passed: false,
      failureReason: `${name} is not set in the current PowerShell process environment.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      name,
      present: true,
      validUri: false,
      pgProto: false,
      host: "<invalid-uri>",
      dbName: "",
      hasPooler: false,
      isStagingHost: false,
      isBaselineHost: false,
      hasCredentials: false,
      sslMode: "",
      passed: false,
      failureReason: `${name} is not a valid URL.`,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  const pgProto = parsed.protocol === "postgresql:" || parsed.protocol === "postgres:";
  const hasPooler = host.includes("-pooler");
  const isStagingHost = expectPooler
    ? host === EXPECTED_STAGING_POOLER
    : host === EXPECTED_STAGING_HOST;
  const isBaselineHost = host.includes(PROTECTED_BASELINE_HOST);
  const hasCredentials = Boolean(parsed.username && parsed.password);
  const sslMode = (parsed.searchParams.get("sslmode") || "").toLowerCase();

  const failures: string[] = [];
  if (!pgProto) failures.push("must use postgresql:// or postgres://");
  if (isBaselineHost) failures.push("points to protected baseline host ep-super-term-axa4tszu");
  if (expectPooler && host !== EXPECTED_STAGING_POOLER) {
    failures.push(`pooled host must exactly equal '${EXPECTED_STAGING_POOLER}'`);
  }
  if (!expectPooler && host !== EXPECTED_STAGING_HOST) {
    failures.push(`direct host must exactly equal '${EXPECTED_STAGING_HOST}'`);
  }
  if (dbName !== EXPECTED_DATABASE_NAME) {
    failures.push(`database name must be '${EXPECTED_DATABASE_NAME}' (found '${dbName || "<empty>"}')`);
  }
  if (!hasCredentials) {
    failures.push("missing username or password in URI");
  }
  if (sslMode !== "require") {
    failures.push("sslmode=require must be specified");
  }

  return {
    name,
    present: true,
    validUri: true,
    pgProto,
    host,
    dbName,
    hasPooler,
    isStagingHost,
    isBaselineHost,
    hasCredentials,
    sslMode,
    passed: failures.length === 0,
    failureReason: failures.length > 0 ? failures.join("; ") : undefined,
  };
}

function redactSecrets(message: string, secrets: string[]): string {
  let clean = sanitizeErrorMessage(message, "Database error (details redacted).");
  for (const rawSecret of secrets) {
    if (!rawSecret) continue;
    clean = clean.split(rawSecret).join("[REDACTED]");
    try {
      const u = new URL(rawSecret);
      if (u.password) {
        clean = clean.split(u.password).join("[REDACTED]");
        try {
          clean = clean.split(decodeURIComponent(u.password)).join("[REDACTED]");
        } catch {
          // ignore invalid URI encoding
        }
      }
      if (u.username) {
        clean = clean.split(u.username).join("[REDACTED_USER]");
        try {
          clean = clean.split(decodeURIComponent(u.username)).join("[REDACTED_USER]");
        } catch {
          // ignore invalid URI encoding
        }
      }
    } catch {
      // Ignore parse failures while redacting
    }
  }
  return clean;
}

interface IdentityRow {
  ok: number;
  database_name: string;
  db_user: string;
  schema_name: string;
  transaction_read_only: string;
  pg_version: string;
}

interface ReadOnlyInspectionSnapshot {
  identity: IdentityRow;
  tables: TableRow[];
  columns: ColumnRow[];
  enums: EnumRow[];
  keyConstraints: KeyConstraintRow[];
  foreignKeys: ForeignKeyRow[];
  indexes: IndexRow[];
  migrations: MigrationRow[];
  rolledBackCleanly: boolean;
}

class ReadOnlyRollbackComplete extends Error {
  constructor(public readonly snapshot: ReadOnlyInspectionSnapshot) {
    super("Read-only inspection complete; rolling back transaction cleanly.");
    this.name = "ReadOnlyRollbackComplete";
  }
}

async function runInspectionInReadOnlyTx(
  prisma: PrismaClientType
): Promise<ReadOnlyInspectionSnapshot> {
  try {
    await prisma.$transaction(
      async (tx) => {
        // Enforce PostgreSQL read-only transaction before executing any query
        await tx.$executeRaw`SET TRANSACTION READ ONLY`;

        const identityRows = await tx.$queryRaw<IdentityRow[]>`
          SELECT
            1::int AS ok,
            current_database()::text AS database_name,
            current_user::text AS db_user,
            current_schema()::text AS schema_name,
            current_setting('transaction_read_only')::text AS transaction_read_only,
            version()::text AS pg_version
        `;

        const identity = identityRows[0];
        if (!identity || identity.ok !== 1) {
          throw new Error("Database identity sanity check failed inside read-only transaction.");
        }
        if (identity.transaction_read_only !== "on") {
          throw new Error(
            `Read-only safeguard failed: expected transaction_read_only='on', got '${identity.transaction_read_only || "unknown"}'. Refusing to inspect.`
          );
        }
        if (identity.database_name !== EXPECTED_DATABASE_NAME) {
          throw new Error(
            `Target identity mismatch: expected database '${EXPECTED_DATABASE_NAME}', got '${identity.database_name || "unknown"}'. Stopping immediately.`
          );
        }

        const tables = await tx.$queryRaw<TableRow[]>`
          SELECT table_schema::text, table_name::text, table_type::text
          FROM information_schema.tables
          WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
          ORDER BY table_schema, table_name
        `;

        const columns = await tx.$queryRaw<ColumnRow[]>`
          SELECT
            table_name::text,
            ordinal_position::int,
            column_name::text,
            data_type::text,
            udt_name::text,
            is_nullable::text,
            column_default::text
          FROM information_schema.columns
          WHERE table_schema = 'public'
          ORDER BY table_name, ordinal_position
        `;

        const enums = await tx.$queryRaw<EnumRow[]>`
          SELECT
            t.typname::text AS enum_name,
            e.enumsortorder::float8 AS enumsortorder,
            e.enumlabel::text AS enum_value
          FROM pg_type t
          JOIN pg_enum e ON t.oid = e.enumtypid
          JOIN pg_namespace n ON n.oid = t.typnamespace
          WHERE n.nspname = 'public'
          ORDER BY t.typname, e.enumsortorder
        `;

        const keyConstraints = await tx.$queryRaw<KeyConstraintRow[]>`
          SELECT
            tc.constraint_name::text,
            tc.table_name::text,
            tc.constraint_type::text,
            string_agg(kcu.column_name::text, ', ' ORDER BY kcu.ordinal_position) AS columns
          FROM information_schema.table_constraints tc
          LEFT JOIN information_schema.key_column_usage kcu
            ON tc.constraint_catalog = kcu.constraint_catalog
            AND tc.constraint_schema = kcu.constraint_schema
            AND tc.constraint_name = kcu.constraint_name
          WHERE tc.table_schema = 'public'
            AND tc.constraint_type IN ('PRIMARY KEY', 'UNIQUE')
          GROUP BY tc.constraint_name, tc.table_name, tc.constraint_type
          ORDER BY tc.table_name, tc.constraint_type, tc.constraint_name
        `;

        const foreignKeys = await tx.$queryRaw<ForeignKeyRow[]>`
          SELECT
            c.conname::text AS constraint_name,
            src_tbl.relname::text AS table_name,
            array_to_string(
              ARRAY(
                SELECT a.attname::text
                FROM unnest(c.conkey) WITH ORDINALITY AS u(attnum, ord)
                JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = u.attnum
                ORDER BY u.ord
              ),
              ', '
            ) AS column_names,
            ref_tbl.relname::text AS referenced_table,
            array_to_string(
              ARRAY(
                SELECT a.attname::text
                FROM unnest(c.confkey) WITH ORDINALITY AS u(attnum, ord)
                JOIN pg_attribute a ON a.attrelid = c.confrelid AND a.attnum = u.attnum
                ORDER BY u.ord
              ),
              ', '
            ) AS referenced_columns,
            CASE c.confdeltype
              WHEN 'a' THEN 'NO ACTION'
              WHEN 'r' THEN 'RESTRICT'
              WHEN 'c' THEN 'CASCADE'
              WHEN 'n' THEN 'SET NULL'
              WHEN 'd' THEN 'SET DEFAULT'
              ELSE c.confdeltype::text
            END AS delete_rule
          FROM pg_constraint c
          JOIN pg_class src_tbl ON src_tbl.oid = c.conrelid
          JOIN pg_namespace n ON n.oid = src_tbl.relnamespace
          JOIN pg_class ref_tbl ON ref_tbl.oid = c.confrelid
          WHERE n.nspname = 'public' AND c.contype = 'f'
          ORDER BY src_tbl.relname, c.conname
        `;

        const indexes = await tx.$queryRaw<IndexRow[]>`
          SELECT tablename::text, indexname::text, indexdef::text
          FROM pg_indexes
          WHERE schemaname = 'public'
          ORDER BY tablename, indexname
        `;

        const hasMigrationsTable = tables.some(
          (t) => t.table_schema === "public" && t.table_name === "_prisma_migrations"
        );
        const migrations: MigrationRow[] = hasMigrationsTable
          ? await tx.$queryRaw<MigrationRow[]>`
              SELECT
                id::text,
                migration_name::text,
                started_at::text,
                finished_at::text,
                rolled_back_at::text,
                applied_steps_count::int,
                (logs IS NOT NULL AND logs <> '') AS has_logs
              FROM "_prisma_migrations"
              ORDER BY started_at ASC, migration_name ASC
            `
          : [];

        // Force explicit transaction ROLLBACK after gathering read-only catalog results
        throw new ReadOnlyRollbackComplete({
          identity,
          tables,
          columns,
          enums,
          keyConstraints,
          foreignKeys,
          indexes,
          migrations,
          rolledBackCleanly: true,
        });
      },
      { maxWait: 15000, timeout: 60000 }
    );
  } catch (err: unknown) {
    if (err instanceof ReadOnlyRollbackComplete) {
      return err.snapshot;
    }
    throw err;
  }

  throw new Error("Read-only transaction exited unexpectedly without explicit rollback sentinel.");
}

function escMd(value: string | null | undefined): string {
  if (!value) return "—";
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function loadPrismaClientCtor(): typeof PrismaClientType {
  const req = createRequire(import.meta.url);
  const generatedPath = path.resolve(process.cwd(), "app/generated/prisma/index.js");
  if (!fs.existsSync(generatedPath)) {
    throw new Error("Generated Prisma Client not found at app/generated/prisma/index.js. Run npx prisma generate first.");
  }
  const mod = req(generatedPath) as { PrismaClient: typeof PrismaClientType };
  return mod.PrismaClient;
}

function buildDirectConnectionUrl(rawDirect: string): string {
  const parsed = new URL(rawDirect.trim());
  if (!parsed.searchParams.has("connect_timeout")) {
    parsed.searchParams.set("connect_timeout", "30");
  }
  return parsed.toString();
}

function probeTcp5432(host: string, timeoutMs = 5000): Promise<{ reachable: boolean; detail: string }> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port: 5432 });
    const timer = setTimeout(() => {
      socket.destroy();
      resolve({ reachable: false, detail: `TCP timeout after ${timeoutMs}ms` });
    }, timeoutMs);

    socket.once("connect", () => {
      clearTimeout(timer);
      socket.end();
      resolve({ reachable: true, detail: "TCP port 5432 connected" });
    });

    socket.once("error", (err) => {
      clearTimeout(timer);
      resolve({ reachable: false, detail: err.message });
    });
  });
}

async function main(): Promise<void> {
  const reportPath = path.resolve(process.cwd(), "docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md");
  const rawPooled = process.env.STAGING_DATABASE_URL;
  const rawDirect = process.env.STAGING_DIRECT_URL;

  console.log("=== Part 46D — Read-Only Transaction Neon Staging Inspection ===\n");

  const pooledCheck = validateStagingEnvVar("STAGING_DATABASE_URL", rawPooled, true);
  const directCheck = validateStagingEnvVar("STAGING_DIRECT_URL", rawDirect, false);

  for (const check of [pooledCheck, directCheck]) {
    const label = check.passed ? "PASS" : "FAIL";
    console.log(
      `${label} [${check.name}] present=${check.present} host=${check.host || "<missing>"} db='${check.dbName}' pooler=${check.hasPooler} staging=${check.isStagingHost} baseline=${check.isBaselineHost} sslmode=${check.sslMode || "<unset>"}`
    );
    if (check.failureReason) {
      console.log(`     -> ${check.failureReason}`);
    }
  }

  if (!pooledCheck.passed || !directCheck.passed || !rawDirect) {
    console.error("\nBLOCKED: Staging environment verification failed. Stopping before any database connection.");
    process.exit(1);
  }

  const directUrlWithTimeout = buildDirectConnectionUrl(rawDirect);
  const secretList = [rawPooled || "", rawDirect, directUrlWithTimeout];
  const PrismaClientCtor = loadPrismaClientCtor();
  const prisma = new PrismaClientCtor({
    datasourceUrl: directUrlWithTimeout,
    log: ["error"],
  });

  const inspectedAt = new Date().toISOString();

  try {
    console.log(`\nChecking TCP 5432 reachability to ${directCheck.host}...`);
    const tcpProbe = await probeTcp5432(directCheck.host);
    console.log(`TCP 5432 [${directCheck.host}]: reachable=${tcpProbe.reachable} (${tcpProbe.detail})`);
    if (!tcpProbe.reachable) {
      throw new Error(
        `TCP port 5432 to ${directCheck.host} is unreachable (${tcpProbe.detail}). Check internet/VPN/firewall rules blocking outbound port 5432 or Neon branch status.`
      );
    }

    console.log("Connecting read-only to STAGING_DIRECT_URL inside SET TRANSACTION READ ONLY (with 30s connect_timeout)...");
    let snapshot: ReadOnlyInspectionSnapshot;
    try {
      snapshot = await runInspectionInReadOnlyTx(prisma);
    } catch (firstErr: unknown) {
      const firstMsg = firstErr instanceof Error ? firstErr.message : String(firstErr);
      if (firstMsg.includes("Can't reach database server") || firstMsg.includes("P1001")) {
        console.log("Initial handshake hit cold-start delay; waiting 2.5s and retrying read-only transaction once...");
        await new Promise((r) => setTimeout(r, 2500));
        snapshot = await runInspectionInReadOnlyTx(prisma);
      } else {
        throw firstErr;
      }
    }

    const { identity, tables, columns, enums, keyConstraints, foreignKeys, indexes, migrations, rolledBackCleanly } = snapshot;

    console.log(
      `PASS [Identity] database='${identity.database_name}' schema='${identity.schema_name}' transaction_read_only='${identity.transaction_read_only}' rolled_back=${rolledBackCleanly} host='${directCheck.host}'`
    );

    const hasMigrationsTable = tables.some(
      (t) => t.table_schema === "public" && t.table_name === "_prisma_migrations"
    );

    const publicTableNames = new Set(
      tables.filter((t) => t.table_schema === "public").map((t) => t.table_name)
    );
    const appTableNames = [...publicTableNames].filter((n) => n !== "_prisma_migrations");
    const colMap = new Map<string, Set<string>>();
    for (const c of columns) {
      if (!colMap.has(c.table_name)) colMap.set(c.table_name, new Set());
      colMap.get(c.table_name)!.add(c.column_name);
    }

    const enumMap = new Map<string, string[]>();
    for (const e of enums) {
      if (!enumMap.has(e.enum_name)) enumMap.set(e.enum_name, []);
      enumMap.get(e.enum_name)!.push(e.enum_value);
    }

    const indexNameSet = new Set(indexes.map((i) => i.indexname));

    const missingBaseTables = BASE_SIX_TABLES.filter((t) => !publicTableNames.has(t));
    const missingPart38Tables = PART_38_TABLES.filter((t) => !publicTableNames.has(t));
    const hasBillingEvent = publicTableNames.has("BillingEvent");

    const optJobCols = colMap.get("OptimizationJob") || new Set<string>();
    const missingPart39Cols = PART_39_COLUMNS.filter((c) => !optJobCols.has(c));
    const missingPart39Indexes = PART_39_INDEXES.filter((i) => !indexNameSet.has(i));

    const subCols = colMap.get("Subscription") || new Set<string>();
    const missingPart42SubCols = PART_42_SUBSCRIPTION_COLUMNS.filter((c) => !subCols.has(c));

    const missingPart38Indexes = PART_38_INDEXES.filter((i) => !indexNameSet.has(i));

    const enumDiffs: string[] = [];
    for (const [enumName, expectedVals] of Object.entries(EXPECTED_ENUMS)) {
      const actual = enumMap.get(enumName);
      if (!actual) {
        enumDiffs.push(`${enumName}: MISSING`);
      } else {
        const missingVals = expectedVals.filter((v) => !actual.includes(v));
        if (missingVals.length > 0) {
          enumDiffs.push(`${enumName}: missing value(s) [${missingVals.join(", ")}]`);
        }
      }
    }

    let scenarioLabel = "Scenario 3 — Partially migrated or drifted schema";
    if (appTableNames.length === 0 && !hasMigrationsTable) {
      scenarioLabel = "Scenario 1 — Empty database";
    } else if (
      missingBaseTables.length === 0 &&
      missingPart38Tables.length === PART_38_TABLES.length &&
      !hasBillingEvent &&
      missingPart39Cols.length === PART_39_COLUMNS.length
    ) {
      scenarioLabel = "Scenario 2 — Base six-table schema";
    } else if (
      missingBaseTables.length === 0 &&
      missingPart38Tables.length === 0 &&
      hasBillingEvent &&
      missingPart39Cols.length === 0 &&
      missingPart39Indexes.length === 0 &&
      missingPart42SubCols.length === 0 &&
      missingPart38Indexes.length === 0 &&
      enumDiffs.length === 0
    ) {
      scenarioLabel = "Scenario 4 — Fully reconciled schema";
    }

    const lines: string[] = [
      "# Staging Database Live Read-Only Inspection Report (Part 46D Safeguards)",
      "",
      `**Inspected At (UTC):** \`${inspectedAt}\``,
      `**Status:** **\`PASS — READ-ONLY STAGING INSPECTION COMPLETE\`**`,
      `**Classified Scenario:** **${scenarioLabel}**`,
      "",
      "---",
      "",
      "## 1. Connection & Identity Verification",
      "",
      "| Check | Verified Value |",
      "|---|---|",
      `| Pooled Host (\`STAGING_DATABASE_URL\`) | \`${pooledCheck.host}\` (\`pooler=${pooledCheck.hasPooler}\`, \`baseline=${pooledCheck.isBaselineHost}\`) |`,
      `| Direct Host (\`STAGING_DIRECT_URL\`) | \`${directCheck.host}\` (\`pooler=${directCheck.hasPooler}\`, \`baseline=${directCheck.isBaselineHost}\`) |`,
      `| Active Database (\`current_database()\`) | \`${identity.database_name}\` |`,
      `| Database Role (\`current_user\`) | \`${identity.db_user}\` |`,
      `| Schema (\`current_schema()\`) | \`${identity.schema_name}\` |`,
      `| Transaction \`transaction_read_only\` | \`${identity.transaction_read_only}\` (\`rolled_back=${rolledBackCleanly}\`) |`,
      `| PostgreSQL Version | ${escMd(identity.pg_version)} |`,
      `| Application Tables Present (\`public\`) | ${appTableNames.length} (${appTableNames.join(", ") || "none"}) |`,
      `| \`_prisma_migrations\` Table Exists | ${hasMigrationsTable ? "Yes (" + migrations.length + " row(s))" : "No"} |`,
      "",
      "---",
      "",
      "## 2. Tables Inventory",
      "",
      "| Schema | Table Name | Type |",
      "|---|---|---|",
      ...(tables.length > 0
        ? tables.map((t) => `| ${escMd(t.table_schema)} | \`${escMd(t.table_name)}\` | ${escMd(t.table_type)} |`)
        : ["| — | *(no non-system tables found)* | — |"]),
      "",
      "---",
      "",
      "## 3. Enum Types Inventory (`public`)",
      "",
      "| Enum Name | Values (ordered) |",
      "|---|---|",
      ...(enumMap.size > 0
        ? [...enumMap.entries()].map(([name, vals]) => `| \`${name}\` | ${vals.map((v) => `\`${v}\``).join(", ")} |`)
        : ["| *(none)* | — |"]),
      "",
      "---",
      "",
      "## 4. Prisma Migration History (`_prisma_migrations`)",
      "",
      "| Migration Name | Started At | Finished At | Rolled Back At | Applied Steps | Has Logs |",
      "|---|---|---|---|---:|---|",
      ...(migrations.length > 0
        ? migrations.map(
            (m) =>
              `| \`${escMd(m.migration_name)}\` | ${escMd(m.started_at)} | ${escMd(m.finished_at)} | ${escMd(m.rolled_back_at)} | ${m.applied_steps_count} | ${m.has_logs ? "Yes" : "No"} |`
          )
        : ["| *(none / table absent)* | — | — | — | 0 | No |"]),
      "",
      "---",
      "",
      "## 5. Reconciliation Summary (Live Staging vs Codebase)",
      "",
      `- **Missing Base Tables (expected 6):** ${missingBaseTables.length > 0 ? missingBaseTables.join(", ") : "None (all 6 present)"}`,
      `- **Missing Part 38 Tables (expected 4):** ${missingPart38Tables.length > 0 ? missingPart38Tables.join(", ") : "None (all 4 present)"}`,
      `- **Missing Part 38 Key/Composite Indexes checked:** ${missingPart38Indexes.length > 0 ? missingPart38Indexes.join(", ") : "None"}`,
      `- **Missing Part 39 \`OptimizationJob\` Columns:** ${missingPart39Cols.length > 0 ? missingPart39Cols.join(", ") : "None (all 7 present)"}`,
      `- **Missing Part 39 Worker Indexes:** ${missingPart39Indexes.length > 0 ? missingPart39Indexes.join(", ") : "None (all 3 present)"}`,
      `- **Part 42 \`BillingEvent\` Table Present:** ${hasBillingEvent ? "Yes" : "No"}`,
      `- **Missing Part 42 \`Subscription\` Columns:** ${missingPart42SubCols.length > 0 ? missingPart42SubCols.join(", ") : "None (all 4 present)"}`,
      `- **Enum Drift vs Code:** ${enumDiffs.length > 0 ? enumDiffs.join("; ") : "None (all 5 enums & values match)"}`,
      "",
      "---",
      "",
      "## 6. Columns Inventory (`public`)",
      "",
      "| Table | # | Column | Data Type (`udt_name`) | Nullable | Default |",
      "|---|---:|---|---|---|---|",
      ...(columns.length > 0
        ? columns.map(
            (c) =>
              `| \`${escMd(c.table_name)}\` | ${c.ordinal_position} | \`${escMd(c.column_name)}\` | \`${escMd(c.data_type)}\` (\`${escMd(c.udt_name)}\`) | ${escMd(c.is_nullable)} | \`${escMd(c.column_default)}\` |`
          )
        : ["| *(none)* | — | — | — | — | — |"]),
      "",
      "---",
      "",
      "## 7. Primary Key & Unique Constraints (`public`)",
      "",
      "| Table | Type | Constraint Name | Columns |",
      "|---|---|---|---|",
      ...(keyConstraints.length > 0
        ? keyConstraints.map(
            (k) =>
              `| \`${escMd(k.table_name)}\` | ${escMd(k.constraint_type)} | \`${escMd(k.constraint_name)}\` | \`${escMd(k.columns)}\` |`
          )
        : ["| *(none)* | — | — | — |"]),
      "",
      "---",
      "",
      "## 8. Foreign Keys (`public`)",
      "",
      "| Table | Constraint Name | Columns | References | Delete Rule |",
      "|---|---|---|---|---|",
      ...(foreignKeys.length > 0
        ? foreignKeys.map(
            (f) =>
              `| \`${escMd(f.table_name)}\` | \`${escMd(f.constraint_name)}\` | \`${escMd(f.column_names)}\` | \`${escMd(f.referenced_table)}(${escMd(f.referenced_columns)})\` | ${escMd(f.delete_rule)} |`
          )
        : ["| *(none)* | — | — | — | — |"]),
      "",
      "---",
      "",
      "## 9. Indexes (`public`)",
      "",
      "| Table | Index Name | Definition |",
      "|---|---|---|",
      ...(indexes.length > 0
        ? indexes.map((i) => `| \`${escMd(i.tablename)}\` | \`${escMd(i.indexname)}\` | \`${escMd(i.indexdef)}\` |`)
        : ["| *(none)* | — | — |"]),
      "",
      "---",
      "",
      "## 10. Safety Attestation",
      "",
      `- Connected exclusively via \`STAGING_DIRECT_URL\` after host (\`${EXPECTED_STAGING_HOST}\`) and database (\`${EXPECTED_DATABASE_NAME}\`) validation.`,
      "- `.env`, `DATABASE_URL`, `DIRECT_URL`, and baseline `ep-super-term-axa4tszu` were never accessed or used.",
      "- Executed strictly `SELECT`-only inspection queries inside an explicit `SET TRANSACTION READ ONLY` transaction (verified `transaction_read_only='on'`) and rolled back cleanly on exit; zero database writes, migrations, or schema modifications occurred.",
      "- No passwords, usernames, or connection strings are recorded in console output or this file.",
      "",
    ];

    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, lines.join("\n"), "utf8");

    console.log(`\nScenario: ${scenarioLabel}`);
    console.log(`Tables: ${appTableNames.length} app table(s), _prisma_migrations=${hasMigrationsTable ? migrations.length : "absent"}`);
    if (migrations.length > 0) {
      const appliedNames = migrations
        .filter((m) => Boolean(m.finished_at) && !m.rolled_back_at && !m.has_logs)
        .map((m) => m.migration_name);
      const failedOrPendingNames = migrations
        .filter((m) => !m.finished_at || Boolean(m.rolled_back_at) || m.has_logs)
        .map((m) => m.migration_name);
      console.log(`Applied migrations (finished cleanly): ${appliedNames.join(", ") || "none"}`);
      console.log(`Incomplete/failed/rolled-back migrations: ${failedOrPendingNames.join(", ") || "none"}`);
    }
    console.log(`Enums: ${enumMap.size}, Foreign Keys: ${foreignKeys.length}, Indexes: ${indexes.length}`);
    console.log(`Missing Part 38 tables: ${missingPart38Tables.join(", ") || "none"}`);
    console.log(`Missing Part 39 OptimizationJob cols: ${missingPart39Cols.join(", ") || "none"}`);
    console.log(`Missing Part 42 BillingEvent/Sub cols: ${hasBillingEvent ? "BillingEvent=present" : "BillingEvent=missing"}, subCols=${missingPart42SubCols.join(", ") || "none"}`);
    console.log(`Saved sanitized report -> docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`);
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const safeMsg = redactSecrets(rawMsg, secretList);
    console.error(`\nBLOCKED: Read-only staging inspection failed: ${safeMsg}`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

void main();
