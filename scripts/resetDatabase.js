import { prisma } from "../lib/prisma.js";

async function main() {
  const tablenames = await prisma.$queryRaw`
  SELECT tablename
  FROM pg_tables
  WHERE schemaname = 'public'
`;

  const tables = tablenames
    .map(({ tablename }) => tablename)
    .filter((name) => name !== "_prisma_migrations")
    .map((name) => `"public"."${name}"`)
    .join(", ");

  if (tables.length > 0) {
    await prisma.$executeRawUnsafe(
      `TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE;`,
    );

    console.log("All tables have been cleared.");
  }
}

main()
  .catch(async (e) => {
    console.error("Failed to clear database:", e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
