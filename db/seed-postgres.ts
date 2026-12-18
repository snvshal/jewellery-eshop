import { initializePostgresSchemaAndSeed, isPostgresConfigured } from "@/lib/postgres";

async function main() {
  if (!isPostgresConfigured()) {
    console.error(
      "DATABASE_URL is not set. Add your Neon Postgres URL to .env.local first."
    );
    process.exit(1);
  }
  await initializePostgresSchemaAndSeed(true);
  console.log("Neon Postgres schema created and seeded successfully.");
}

main().catch((err) => {
  console.error("Failed to seed Neon Postgres:", err);
  process.exit(1);
});
