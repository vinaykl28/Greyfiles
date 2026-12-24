import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema";

// Required in Node.js environments for interactive Neon WebSocket transactions
neonConfig.webSocketConstructor = ws;

const globalForDb = globalThis as unknown as {
  neonPool?: Pool;
};

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }

  if (!globalForDb.neonPool) {
    globalForDb.neonPool = new Pool({ connectionString });
  }
  return globalForDb.neonPool;
}

export const db = drizzle(getPool(), { schema });
export type Database = typeof db;
