import { createDbClient } from "../client.js";
import { customers } from "../schema/index.js";

const db = createDbClient();

/**
 * Seed minimal demo data for the AI service.
 *
 * Note: Product data is managed via KeyStatic and seeded to Vendure.
 * This seed only creates auxiliary data not stored in Vendure.
 *
 * Usage: npx tsx packages/database/src/seed/demo.ts
 */
async function seed() {
  console.log("Seeding database with demo data...");

  // Demo customer for testing
  console.log("Inserting demo customer...");
  await db
    .insert(customers)
    .values({
      id: "cust_demo",
      email: "demo@example.com",
      firstName: "Demo",
      lastName: "User",
      preferences: { marketingOptIn: true },
    })
    .onConflictDoNothing();

  console.log("Seed complete!");
  console.log("");
  console.log("Note: Product data is managed via KeyStatic.");
  console.log("Run 'just seed' to sync products from KeyStatic to Vendure.");
}

seed().catch(console.error);
