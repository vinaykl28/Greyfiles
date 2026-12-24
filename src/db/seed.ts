import "dotenv/config";
import { PRODUCTS } from "../content/catalog";
import { db } from "./index";
import { products } from "./schema";

const INITIAL_STOCK: Record<string, number> = {
  "case-002": 50,
  "case-0714": 50,
  "bundle-all": 0, // Bundle inventory is derived from case-002 + case-0714
};

const BUNDLE_COMPONENTS: Record<string, string[] | null> = {
  "case-002": null,
  "case-0714": null,
  "bundle-all": ["case-002", "case-0714"],
};

async function seed() {
  for (const item of PRODUCTS) {
    const pricePaise = item.price * 100;
    const shippingPaise = item.shipping * 100;
    const stock = INITIAL_STOCK[item.id] ?? 0;
    const bundleComponents = BUNDLE_COMPONENTS[item.id] ?? null;

    await db
      .insert(products)
      .values({
        id: item.id,
        name: item.title,
        price: pricePaise,
        shipping: shippingPaise,
        stock,
        bundleComponents,
      })
      .onConflictDoUpdate({
        target: products.id,
        set: {
          name: item.title,
          price: pricePaise,
          shipping: shippingPaise,
          bundleComponents,
          updatedAt: new Date(),
        },
      });
  }

  const rows = await db.select().from(products);
  console.log("Seeded products:");
  for (const row of rows) {
    console.log(
      `  - ${row.id}: ${row.name} | price=${row.price} paise | shipping=${row.shipping} paise | stock=${row.stock} | bundle=${JSON.stringify(row.bundleComponents)}`
    );
  }
  process.exit(0);
}

seed().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
