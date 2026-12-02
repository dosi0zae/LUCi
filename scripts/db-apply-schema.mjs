// Applies supabase/schema.sql (or another .sql file given as the first argument) to the Trip Chain database.
// Connects through the Seoul session pooler with SUPABASE_URL + SUPABASE_DB_PASSWORD from .env.local.
//
//   node scripts/db-apply-schema.mjs [path/to/file.sql]

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function loadEnv() {
  const env = { ...process.env };
  for (const line of readFileSync(resolve(root, ".env.local"), "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !(match[1] in process.env)) {
      env[match[1]] = match[2].trim();
    }
  }
  return env;
}

export function dbClient(env = loadEnv()) {
  const ref = new URL(env.SUPABASE_URL).hostname.split(".")[0];
  if (!env.SUPABASE_DB_PASSWORD) {
    throw new Error("SUPABASE_DB_PASSWORD is missing in .env.local");
  }
  return new pg.Client({
    host: env.SUPABASE_DB_HOST ?? "aws-0-ap-northeast-2.pooler.supabase.com",
    port: 5432,
    user: `postgres.${ref}`,
    password: env.SUPABASE_DB_PASSWORD,
    database: "postgres",
    ssl: { rejectUnauthorized: false },
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = resolve(root, process.argv[2] ?? "supabase/schema.sql");
  const client = dbClient();
  await client.connect();
  try {
    await client.query(readFileSync(file, "utf8"));
    const { rows } = await client.query(
      "select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename",
    );
    console.log(`Applied ${file}`);
    for (const row of rows) {
      console.log(`  ${row.tablename}${row.rowsecurity ? "" : "  (RLS OFF!)"}`);
    }
  } finally {
    await client.end();
  }
}
