import 'server-only';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import postgres, { type Sql } from 'postgres';
import {
  seedCustomers,
  seedInvoices,
  seedRevenue,
  seedUsers,
} from '@/app/lib/placeholder-data';

export type SQLParam = string | number | boolean | null;

const globalForDb = globalThis as unknown as {
  acmeSqlite?: DatabaseSync;
  acmePg?: Sql;
  acmeDbInitPromise?: Promise<void>;
};

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) {
    return false;
  }
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) {
    return false;
  }
  return timingSafeEqual(keyBuffer, derivedBuffer);
}

function getPostgresUrl(): string | undefined {
  return process.env.POSTGRES_URL || process.env.DATABASE_URL || undefined;
}

function toPostgresPlaceholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function getPostgresClient(): Sql {
  if (!globalForDb.acmePg) {
    const url = getPostgresUrl();
    if (!url) {
      throw new Error('Missing POSTGRES_URL or DATABASE_URL.');
    }
    const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
    globalForDb.acmePg = postgres(url, {
      ssl: isLocal ? false : 'require',
    });
  }
  return globalForDb.acmePg;
}

async function getSqliteClient(): Promise<DatabaseSync> {
  if (!globalForDb.acmeSqlite) {
    const { DatabaseSync } = await import('node:sqlite');
    const dataDir = path.join(process.cwd(), 'data');
    mkdirSync(dataDir, { recursive: true });
    globalForDb.acmeSqlite = new DatabaseSync(path.join(dataDir, 'acme.db'));
  }
  return globalForDb.acmeSqlite;
}

async function initPostgres(sql: Sql) {
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      image_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'paid')),
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS revenue (
      month TEXT PRIMARY KEY,
      revenue INTEGER NOT NULL,
      sort_order INTEGER NOT NULL
    );
  `);

  const userCount = await sql`SELECT COUNT(*) AS count FROM users`;
  if (Number(userCount[0]?.count ?? 0) === 0) {
    for (const user of seedUsers) {
      await sql`
        INSERT INTO users (id, name, email, password)
        VALUES (${user.id}, ${user.name}, ${user.email}, ${hashPassword(user.password)})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const customerCount = await sql`SELECT COUNT(*) AS count FROM customers`;
  if (Number(customerCount[0]?.count ?? 0) === 0) {
    for (const customer of seedCustomers) {
      await sql`
        INSERT INTO customers (id, name, email, image_url)
        VALUES (${customer.id}, ${customer.name}, ${customer.email}, ${customer.image_url})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const invoiceCount = await sql`SELECT COUNT(*) AS count FROM invoices`;
  if (Number(invoiceCount[0]?.count ?? 0) === 0) {
    for (const invoice of seedInvoices) {
      await sql`
        INSERT INTO invoices (id, customer_id, amount, status, date)
        VALUES (${invoice.id}, ${invoice.customer_id}, ${invoice.amount}, ${invoice.status}, ${invoice.date})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }

  const revenueCount = await sql`SELECT COUNT(*) AS count FROM revenue`;
  if (Number(revenueCount[0]?.count ?? 0) === 0) {
    for (let index = 0; index < seedRevenue.length; index += 1) {
      const entry = seedRevenue[index];
      await sql`
        INSERT INTO revenue (month, revenue, sort_order)
        VALUES (${entry.month}, ${entry.revenue}, ${index + 1})
        ON CONFLICT (month) DO NOTHING
      `;
    }
  }
}

function initSqlite(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      image_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'paid')),
      date TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS revenue (
      month TEXT PRIMARY KEY,
      revenue INTEGER NOT NULL,
      sort_order INTEGER NOT NULL
    );
  `);

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (Number(userCount?.count ?? 0) === 0) {
    const insertUser = db.prepare(
      'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
    );
    for (const user of seedUsers) {
      insertUser.run(
        user.id,
        user.name,
        user.email,
        hashPassword(user.password),
      );
    }
  }

  const customerCount = db
    .prepare('SELECT COUNT(*) AS count FROM customers')
    .get();
  if (Number(customerCount?.count ?? 0) === 0) {
    const insertCustomer = db.prepare(
      'INSERT INTO customers (id, name, email, image_url) VALUES (?, ?, ?, ?)',
    );
    for (const customer of seedCustomers) {
      insertCustomer.run(
        customer.id,
        customer.name,
        customer.email,
        customer.image_url,
      );
    }
  }

  const invoiceCount = db
    .prepare('SELECT COUNT(*) AS count FROM invoices')
    .get();
  if (Number(invoiceCount?.count ?? 0) === 0) {
    const insertInvoice = db.prepare(
      'INSERT INTO invoices (id, customer_id, amount, status, date) VALUES (?, ?, ?, ?, ?)',
    );
    for (const invoice of seedInvoices) {
      insertInvoice.run(
        invoice.id,
        invoice.customer_id,
        invoice.amount,
        invoice.status,
        invoice.date,
      );
    }
  }

  const revenueCount = db
    .prepare('SELECT COUNT(*) AS count FROM revenue')
    .get();
  if (Number(revenueCount?.count ?? 0) === 0) {
    const insertRevenue = db.prepare(
      'INSERT INTO revenue (month, revenue, sort_order) VALUES (?, ?, ?)',
    );
    seedRevenue.forEach((entry, index) => {
      insertRevenue.run(entry.month, entry.revenue, index + 1);
    });
  }
}

async function ensureInitialized() {
  if (!globalForDb.acmeDbInitPromise) {
    globalForDb.acmeDbInitPromise = (async () => {
      if (getPostgresUrl()) {
        const sql = getPostgresClient();
        await initPostgres(sql);
      } else {
        const db = await getSqliteClient();
        initSqlite(db);
      }
    })().catch((error) => {
      globalForDb.acmeDbInitPromise = undefined;
      throw error;
    });
  }
  await globalForDb.acmeDbInitPromise;
}

export async function queryAll<T = Record<string, unknown>>(
  query: string,
  params: SQLParam[] = [],
): Promise<T[]> {
  await ensureInitialized();
  if (getPostgresUrl()) {
    const sql = getPostgresClient();
    const rows = await sql.unsafe(
      toPostgresPlaceholders(query),
      params as (string | number | boolean | null)[],
    );
    return rows as unknown as T[];
  }
  const db = await getSqliteClient();
  const normalizedParams = params.map((p) =>
    typeof p === 'boolean' ? (p ? 1 : 0) : p,
  );
  return db.prepare(query).all(...normalizedParams) as unknown as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  query: string,
  params: SQLParam[] = [],
): Promise<T | undefined> {
  const rows = await queryAll<T>(query, params);
  return rows[0];
}

export async function execute(
  query: string,
  params: SQLParam[] = [],
): Promise<void> {
  await ensureInitialized();
  if (getPostgresUrl()) {
    const sql = getPostgresClient();
    await sql.unsafe(
      toPostgresPlaceholders(query),
      params as (string | number | boolean | null)[],
    );
    return;
  }
  const db = await getSqliteClient();
  const normalizedParams = params.map((p) =>
    typeof p === 'boolean' ? (p ? 1 : 0) : p,
  );
  db.prepare(query).run(...normalizedParams);
}
