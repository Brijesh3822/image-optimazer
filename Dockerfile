# =============================================================================
# Stage 1: Build stage (compile React Router SSR & client bundles)
# =============================================================================
FROM node:22-bookworm-slim AS builder

WORKDIR /app

# Install openssl and certificates required by Prisma and download agents
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

# Install all dependencies (including devDependencies required for Vite & TypeScript build)
RUN npm ci

COPY . .

# Generate Prisma client and CommonJS compatibility wrapper
RUN npx prisma generate && node scripts/ensure-prisma-commonjs.cjs

# Compile React Router SSR server and client assets
RUN npm run build

# Prune devDependencies to keep production image minimal
RUN npm prune --omit=dev && npm cache clean --force

# =============================================================================
# Stage 2: Production Runtime stage
# =============================================================================
FROM node:22-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install runtime OpenSSL dependency for Prisma
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Copy package descriptors
COPY package.json package-lock.json ./

# Copy production node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy compiled build output (server and client assets)
COPY --from=builder /app/build ./build

# Copy generated Prisma client
COPY --from=builder /app/app/generated/prisma ./app/generated/prisma

# Copy database schema, migrations, and initialization scripts
COPY prisma ./prisma
COPY scripts ./scripts

EXPOSE 3000

CMD ["npm", "run", "docker-start"]
