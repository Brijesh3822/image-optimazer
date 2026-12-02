import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import type { PrismaClient as PrismaClientType } from "./generated/prisma";

const require = createRequire(import.meta.url);
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const localGeneratedEntry = path.resolve(currentDir, "generated/prisma/index.js");
const cwdGeneratedEntry = path.resolve(process.cwd(), "app/generated/prisma/index.js");
const prismaEntryPath = fs.existsSync(localGeneratedEntry) ? localGeneratedEntry : cwdGeneratedEntry;
const prismaModule = require(prismaEntryPath);
const PrismaClient = prismaModule.PrismaClient as typeof PrismaClientType;

export type { PrismaClientType as PrismaClient };

declare global {
  // eslint-disable-next-line no-var
  var __prismaClient: PrismaClientType | undefined;
}

if (!globalThis.__prismaClient) {
  globalThis.__prismaClient = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

const prisma = globalThis.__prismaClient;

export default prisma;
