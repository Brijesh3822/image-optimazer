import prisma from "../app/db.server";

async function main() {
  const sessions = await prisma.session.findMany();
  console.log("Found sessions:", sessions.map(s => ({
    id: s.id,
    shop: s.shop,
    isOnline: s.isOnline,
    scope: s.scope,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
