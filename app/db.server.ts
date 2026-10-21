import { createRequire } from "node:module";
import type { PrismaClient as PrismaClientType } from "./generated/prisma";

const require = createRequire(import.meta.url);
const prismaModule = require("./generated/prisma");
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
