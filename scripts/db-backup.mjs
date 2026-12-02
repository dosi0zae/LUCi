// Weekly backup of the Trip Chain database: every table in the public schema is written as JSON to
// backups/<YYYY-MM-DD>/ in the project folder (gitignored: it holds people's data). The newest 12
// backups are kept, older ones removed. Run by the Windows scheduled task "TripChain DB Backup".
//
//   node scripts/db-backup.mjs
//
// Restore: each file is the table's rows as a JSON array (see scripts/db-apply-schema.mjs for the
// connection); insert them back table by table, profiles first.

import { appendFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dbClient } from "./db-apply-schema.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backupsDir = resolve(root, "backups");
const KEEP = 12;

function log(line) {
  const stamped = `${new Date().toISOString()} ${line}`;
  console.log(stamped);
  mkdirSync(backupsDir, { recursive: true });
  appendFileSync(resolve(backupsDir, "backup.log"), stamped + "\n");
}

const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
const target = resolve(backupsDir, day);
const client = dbClient();

try {
  await client.connect();
  const { rows: tables } = await client.query(
    "select tablename from pg_tables where schemaname = 'public' order by tablename",
  );
  mkdirSync(target, { recursive: true });
  const counts = [];
  for (const { tablename } of tables) {
    const { rows } = await client.query(`select * from public."${tablename}"`);
    writeFileSync(resolve(target, `${tablename}.json`), JSON.stringify(rows, null, 1));
    counts.push(`${tablename} ${rows.length}`);
  }
  log(`backup ${day}: ${counts.join(", ")}`);

  const old = readdirSync(backupsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{4}-\d{2}-\d{2}$/.test(entry.name))
    .map((entry) => entry.name)
    .sort()
    .slice(0, -KEEP);
  for (const name of old) {
    rmSync(resolve(backupsDir, name), { recursive: true, force: true });
    log(`removed old backup ${name}`);
  }
} catch (error) {
  log(`backup FAILED: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
