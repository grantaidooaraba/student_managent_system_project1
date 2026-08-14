/**
 * Shared PostgreSQL pool for the Next.js app.
 * Uses DATABASE_URL from .env.local
 */
import { Pool } from "pg";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

// Reuse the pool in development (avoids exhausting connections on hot reload)
if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}
