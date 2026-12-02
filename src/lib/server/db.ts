import { Pool, type PoolClient } from "pg";

// Server-only access to the Trip Chain database (Supabase, Seoul). Every query runs on our own API
// routes; the browser never talks to the database. Connects through Supabase's transaction pooler,
// which suits serverless functions (each request borrows a connection for a moment).
//
// Needs SUPABASE_URL and SUPABASE_DB_PASSWORD. Without them `isDbConfigured()` is false and the app
// keeps everything on the device, exactly as before the database existed.

let pool: Pool | null = null;

export function isDbConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_DB_PASSWORD);
}

function getPool(): Pool {
  if (pool) {
    return pool;
  }
  const ref = new URL(process.env.SUPABASE_URL as string).hostname.split(".")[0];
  pool = new Pool({
    host: process.env.SUPABASE_DB_HOST ?? "aws-0-ap-northeast-2.pooler.supabase.com",
    port: 6543,
    user: `postgres.${ref}`,
    password: process.env.SUPABASE_DB_PASSWORD,
    database: "postgres",
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000,
  });
  return pool;
}

export async function query<T extends Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  const result = await getPool().query<T>(text, values);
  return result.rows;
}

// Runs several statements as one unit: all of them land, or none do.
export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
