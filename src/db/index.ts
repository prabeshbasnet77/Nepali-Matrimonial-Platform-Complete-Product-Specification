import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import path from "node:path";

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export interface DbClient {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
}

const globalForDb = globalThis as unknown as {
  __sajiloPool?: Pool;
  __sajiloPglite?: PGlite;
  __sajiloMigrated?: Promise<void>;
};

function getPgPool(): Pool {
  if (!globalForDb.__sajiloPool) {
    globalForDb.__sajiloPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
    });
  }
  return globalForDb.__sajiloPool;
}

function getPglite(): PGlite {
  if (!globalForDb.__sajiloPglite) {
    const dataDir = path.join(process.cwd(), "data", "pgdata");
    fs.mkdirSync(dataDir, { recursive: true });
    globalForDb.__sajiloPglite = new PGlite(dataDir);
  }
  return globalForDb.__sajiloPglite;
}

export async function runMigrations(client: DbClient): Promise<void> {
  const migrationPath = path.join(process.cwd(), "db", "migrations", "001_initial_schema.sql");
  if (!fs.existsSync(migrationPath)) return;
  const sql = fs.readFileSync(migrationPath, "utf-8");
  await client.exec(sql);
}

async function ensureReady(): Promise<DbClient> {
  const useExternalPg = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);

  const client: DbClient = useExternalPg
    ? {
        async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
          const res = await getPgPool().query(sql, params);
          return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
        },
        async exec(sql: string) {
          await getPgPool().query(sql);
        },
      }
    : {
        async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
          const pg = getPglite();
          await pg.waitReady;
          const res = await pg.query<T>(sql, params);
          return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
        },
        async exec(sql: string) {
          const pg = getPglite();
          await pg.waitReady;
          await pg.exec(sql);
        },
      };

  if (!globalForDb.__sajiloMigrated) {
    globalForDb.__sajiloMigrated = (async () => {
      await runMigrations(client);
      // Auto-seed if membership_plans is empty (idempotent first-boot setup)
      const countRes = await client.query<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM membership_plans"
      );
      if (Number(countRes.rows[0]?.cnt ?? 0) === 0) {
        const { seedDatabase } = await import("./seed-data");
        await seedDatabase(client);
      }
    })();
  }
  await globalForDb.__sajiloMigrated;
  return client;
}

export async function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const client = await ensureReady();
  return client.query<T>(sql, params);
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const res = await query<T>(sql, params);
  return res.rows[0] ?? null;
}

export async function execSql(sql: string): Promise<void> {
  const client = await ensureReady();
  await client.exec(sql);
}
