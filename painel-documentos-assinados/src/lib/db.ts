import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

type QueryFn = <T = Record<string, unknown>>(
  text: string,
  params?: unknown[],
) => Promise<T[]>;

const globalForDb = globalThis as unknown as {
  __painelPool?: pg.Pool;
  __painelPglite?: Promise<PGlite>;
};

function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

function getPool(databaseUrl: string): pg.Pool {
  if (!globalForDb.__painelPool) {
    globalForDb.__painelPool = new pg.Pool({
      connectionString: databaseUrl,
      max: 5,
    });
  }
  return globalForDb.__painelPool;
}

async function getLocal(): Promise<PGlite> {
  if (!globalForDb.__painelPglite) {
    globalForDb.__painelPglite = startLocal().catch((error: unknown) => {
      globalForDb.__painelPglite = undefined;
      throw error;
    });
  }
  return globalForDb.__painelPglite;
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite();
  const migrationsDir = path.join(process.cwd(), "migrations");
  const files = (await readdir(migrationsDir).catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    await db.exec(await readFile(path.join(migrationsDir, file), "utf8"));
  }
  return db;
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const databaseUrl = getDatabaseUrl();
  if (databaseUrl !== "") {
    const pool = getPool(databaseUrl);
    return (await pool.query(text, params)).rows as T[];
  }
  const db = await getLocal();
  return (await db.query<T>(text, params)).rows;
}

export async function withTransaction<R>(
  fn: (query: QueryFn) => Promise<R>,
): Promise<R> {
  const databaseUrl = getDatabaseUrl();
  if (databaseUrl !== "") {
    const pool = getPool(databaseUrl);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await fn(async <T = Record<string, unknown>>(
        text: string,
        params: unknown[] = [],
      ) => (await client.query(text, params)).rows as T[]);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  const db = await getLocal();
  return db.transaction(async (tx) =>
    fn(async <T = Record<string, unknown>>(
      text: string,
      params: unknown[] = [],
    ) => (await tx.query<T>(text, params)).rows),
  );
}
