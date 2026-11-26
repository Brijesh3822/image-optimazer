import "dotenv/config";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env"), override: true });
dotenv.config({ path: path.resolve(process.cwd(), ".env.local"), override: true });

import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";

const requiredScopes = [
  "read_products",
  "write_products",
  "read_files",
  "write_files",
];

const envScopes = process.env.SCOPES
  ? process.env.SCOPES.split(",").map((s) => s.trim()).filter(Boolean)
  : [];

const activeScopes = Array.from(
  new Set([...requiredScopes, ...envScopes])
);

const isProduction = process.env.NODE_ENV === "production";
const isBuildStep =
  process.argv.some((arg) => arg.includes("react-router") || arg.includes("vite")) &&
  process.argv.includes("build");

const rawApiKey = process.env.SHOPIFY_API_KEY?.trim() || "";
const rawApiSecret = process.env.SHOPIFY_API_SECRET?.trim() || "";
const rawAppUrl = process.env.SHOPIFY_APP_URL?.trim() || "";

function isPlaceholderConfig(value: string, forbidden: string[]): boolean {
  return !value || forbidden.includes(value) || value.includes("<YOUR_");
}

if (isProduction && !isBuildStep) {
  const invalidVars: string[] = [];
  if (isPlaceholderConfig(rawApiKey, ["dummy_api_key_for_testing"])) {
    invalidVars.push("SHOPIFY_API_KEY");
  }
  if (isPlaceholderConfig(rawApiSecret, ["dummy_api_secret_for_testing"])) {
    invalidVars.push("SHOPIFY_API_SECRET");
  }
  if (
    isPlaceholderConfig(rawAppUrl, ["https://example.com", "http://example.com"]) ||
    !rawAppUrl.startsWith("https://")
  ) {
    invalidVars.push("SHOPIFY_APP_URL");
  }

  if (invalidVars.length > 0) {
    throw new Error(
      `[ShopifyConfig] Missing or invalid production environment variable(s): ${invalidVars.join(", ")}.`
    );
  }
}

const shopify = shopifyApp({
  apiKey: rawApiKey || "dummy_api_key_for_testing",
  apiSecretKey: rawApiSecret || "dummy_api_secret_for_testing",
  apiVersion: ApiVersion.July26,
  scopes: activeScopes,
  appUrl: rawAppUrl || "https://example.com",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma as unknown as ConstructorParameters<typeof PrismaSessionStorage>[0]),
  distribution: AppDistribution.AppStore,
  future: {
    expiringOfflineAccessTokens: true,
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export const apiVersion = ApiVersion.July26;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
