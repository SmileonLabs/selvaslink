import bcrypt from "bcryptjs";
import { db, runSeedInserts } from "@workspace/db";
import { sql } from "drizzle-orm";

const HASH = await bcrypt.hash("password123", 10);

async function seed() {
  console.log("Seeding database...");

  await db.execute(
    sql`TRUNCATE TABLE activities, settlements, deals, products, creators, users RESTART IDENTITY CASCADE`,
  );

  const counts = await db.transaction((tx) => runSeedInserts(tx, HASH));

  console.log(`✓ Users: ${counts.users}`);
  console.log(`✓ Creators: ${counts.creators}`);
  console.log(`✓ Products: ${counts.products}`);
  console.log(`✓ Deals: ${counts.deals}`);
  console.log("✓ Settlements & Activities seeded");
  console.log("Done!");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
