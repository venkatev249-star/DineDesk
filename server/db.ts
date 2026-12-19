import pg, { type Pool as PgPool, type PoolConfig } from "pg";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import fs from "fs";
import path from "path";
import * as schema from "../shared/schema.js";

const { Pool } = pg;

export type DbInstance = ReturnType<typeof drizzlePg<typeof schema>>;
export type DbMode = "postgres" | "cloudsql" | "pglite";

let dbInstance: DbInstance | null = null;
let poolInstance: PgPool | null = null;
let pgliteInstance: PGlite | null = null;
let dbMode: DbMode = "pglite";

function parsePoolMax(): number {
  const n = Number(process.env.DB_POOL_MAX);
  return Number.isInteger(n) && n > 0 && n <= 100 ? n : 10;
}

function buildSslConfig(): boolean | { rejectUnauthorized: boolean; ca?: string } | undefined {
  const url = process.env.DATABASE_URL || "";
  const sslMode = process.env.PGSSLMODE || "";
  const needsSsl =
    sslMode === "require" ||
    sslMode === "verify-ca" ||
    sslMode === "verify-full" ||
    url.includes("sslmode=require") ||
    url.includes("sslmode=verify-ca") ||
    url.includes("sslmode=verify-full");

  if (!needsSsl) return undefined;

  const caPath = process.env.PGSSL_CA_PATH;
  const ca =
    caPath && fs.existsSync(caPath) ? fs.readFileSync(caPath, "utf8") : undefined;

  const strictVerify =
    Boolean(ca) ||
    sslMode === "verify-ca" ||
    sslMode === "verify-full" ||
    url.includes("sslmode=verify-ca") ||
    url.includes("sslmode=verify-full") ||
    process.env.PGSSL_REJECT_UNAUTHORIZED === "true";

  return {
    rejectUnauthorized: strictVerify,
    ...(ca ? { ca } : {}),
  };
}

function buildPgPoolConfig(): PoolConfig | null {
  const max = parsePoolMax();
  const basePoolOpts = {
    max,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  };

  if (process.env.DATABASE_URL) {
    dbMode = "postgres";
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: buildSslConfig(),
      ...basePoolOpts,
    };
  }

  // Google Cloud SQL Unix socket support (/cloudsql/<INSTANCE_CONNECTION_NAME>)
  if (
    process.env.INSTANCE_CONNECTION_NAME &&
    process.env.DB_USER &&
    process.env.DB_NAME
  ) {
    if (!process.env.DB_PASS && process.env.ALLOW_EMPTY_DB_PASS !== "true") {
      throw new Error(
        "DB_PASS is required for Cloud SQL connection unless ALLOW_EMPTY_DB_PASS=true."
      );
    }
    const socketPath =
      process.env.DB_SOCKET_PATH ||
      `/cloudsql/${process.env.INSTANCE_CONNECTION_NAME}`;
    dbMode = "cloudsql";
    return {
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      host: socketPath,
      ...basePoolOpts,
    };
  }

  return null;
}

export async function getDb(): Promise<DbInstance> {
  if (dbInstance) return dbInstance;

  const pgConfig = buildPgPoolConfig();
  if (pgConfig) {
    poolInstance = new Pool(pgConfig);
    if (typeof (poolInstance as unknown as { on?: Function }).on === "function") {
      (
        poolInstance as unknown as {
          on: (event: string, cb: (err: Error) => void) => void;
        }
      ).on("error", (err) => {
        console.error("PostgreSQL pool error:", err.message);
      });
    }
    dbInstance = drizzlePg(poolInstance, { schema });
    await ensureSchema(poolInstance);
    return dbInstance;
  }

  // Zero-config embedded PostgreSQL for local development without external Postgres service
  dbMode = "pglite";
  const dataDir = process.env.DINEDESK_PGDATA_DIR
    ? path.resolve(process.env.DINEDESK_PGDATA_DIR)
    : path.resolve(process.cwd(), ".dinedesk-pgdata");
  pgliteInstance = new PGlite(dataDir);
  await pgliteInstance.waitReady;
  dbInstance = drizzlePglite(pgliteInstance, { schema }) as unknown as DbInstance;
  await ensureSchemaPglite(pgliteInstance);
  return dbInstance;
}

export function getDbMode(): DbMode {
  return dbMode;
}

export async function pingDb(): Promise<{
  ok: boolean;
  mode: DbMode;
  latencyMs: number;
}> {
  const start = Date.now();
  try {
    await getDb();
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Database ping timeout")), 3000)
    );

    if (poolInstance) {
      await Promise.race([poolInstance.query("SELECT 1"), timeoutPromise]);
    } else if (pgliteInstance) {
      await Promise.race([pgliteInstance.query("SELECT 1"), timeoutPromise]);
    } else {
      return { ok: false, mode: dbMode, latencyMs: Date.now() - start };
    }

    return { ok: true, mode: dbMode, latencyMs: Date.now() - start };
  } catch (err) {
    console.error("Database health check failed:", (err as Error).message);
    return { ok: false, mode: dbMode, latencyMs: Date.now() - start };
  }
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer',
  phone TEXT,
  dietary_notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  tasting_notes TEXT,
  pairing_suggestion TEXT,
  allergens TEXT,
  price_cents INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  dietary_labels JSONB NOT NULL DEFAULT '[]'::jsonb,
  prep_time_minutes INTEGER NOT NULL DEFAULT 18,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  fulfillment_type TEXT NOT NULL DEFAULT 'dine_in',
  table_or_address TEXT,
  payment_method TEXT NOT NULL DEFAULT 'card',
  payment_status TEXT NOT NULL DEFAULT 'paid',
  status TEXT NOT NULL DEFAULT 'placed',
  notes TEXT,
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  service_fee_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  item_image TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  quantity INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  confirmation_code TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  reservation_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  guest_count INTEGER NOT NULL,
  seating_area TEXT NOT NULL DEFAULT 'Main Dining Room',
  occasion TEXT,
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
`;

async function ensureSchema(pool: PgPool) {
  await pool.query(SCHEMA_SQL);
}

async function ensureSchemaPglite(pglite: PGlite) {
  await pglite.exec(SCHEMA_SQL);
}

export async function closeDb() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
  if (pgliteInstance) {
    await pgliteInstance.close();
    pgliteInstance = null;
  }
  dbInstance = null;
}
