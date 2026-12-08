import 'server-only';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  seedCustomers,
  seedInvoices,
  seedRevenue,
  seedUsers,
} from '@/app/lib/placeholder-data';

const globalForDb = globalThis as unknown as {
  acmeDb?: DatabaseSync;
  acmeDbInitialized?: boolean;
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

function initializeSchema(db: DatabaseSync) {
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
}

function seedIfEmpty(db: DatabaseSync) {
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

export function getDb(): DatabaseSync {
  if (!globalForDb.acmeDb) {
    const dataDir = path.join(process.cwd(), 'data');
    mkdirSync(dataDir, { recursive: true });
    globalForDb.acmeDb = new DatabaseSync(path.join(dataDir, 'acme.db'));
  }

  if (!globalForDb.acmeDbInitialized) {
    initializeSchema(globalForDb.acmeDb);
    seedIfEmpty(globalForDb.acmeDb);
    globalForDb.acmeDbInitialized = true;
  }

  return globalForDb.acmeDb;
}
