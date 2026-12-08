import 'server-only';
import { queryAll, queryOne } from '@/app/lib/db';
import {
  CustomerField,
  CustomersTableType,
  FormattedCustomersTable,
  InvoiceForm,
  InvoicesTable,
  LatestInvoice,
  LatestInvoiceRaw,
  Revenue,
} from '@/app/lib/definitions';
import { verifySession } from '@/app/lib/session';
import { formatCurrency } from '@/app/lib/utils';

const ITEMS_PER_PAGE = 6;

export async function fetchRevenue(): Promise<Revenue[]> {
  await verifySession();
  const rows = await queryAll<{ month: string; revenue: number | string }>(
    'SELECT month, revenue FROM revenue ORDER BY sort_order ASC',
  );
  return rows.map((row) => ({
    month: String(row.month),
    revenue: Number(row.revenue),
  }));
}

export async function fetchLatestInvoices(): Promise<LatestInvoice[]> {
  await verifySession();
  const rows = await queryAll<LatestInvoiceRaw>(
    `SELECT invoices.amount, customers.name, customers.image_url, customers.email, invoices.id
     FROM invoices
     JOIN customers ON invoices.customer_id = customers.id
     ORDER BY invoices.date DESC, invoices.id DESC
     LIMIT 5`,
  );

  return rows.map((invoice) => ({
    id: String(invoice.id),
    name: String(invoice.name),
    image_url: String(invoice.image_url),
    email: String(invoice.email),
    amount: formatCurrency(Number(invoice.amount)),
  }));
}

export async function fetchCardData() {
  await verifySession();
  const [invoiceCountRow, customerCountRow, statusTotalsRow] =
    await Promise.all([
      queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM invoices',
      ),
      queryOne<{ count: number | string }>(
        'SELECT COUNT(*) AS count FROM customers',
      ),
      queryOne<{ paid: number | string; pending: number | string }>(
        `SELECT
           COALESCE(SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END), 0) AS paid,
           COALESCE(SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END), 0) AS pending
         FROM invoices`,
      ),
    ]);

  const numberOfInvoices = Number(invoiceCountRow?.count ?? 0);
  const numberOfCustomers = Number(customerCountRow?.count ?? 0);
  const totalPaidInvoices = formatCurrency(Number(statusTotalsRow?.paid ?? 0));
  const totalPendingInvoices = formatCurrency(
    Number(statusTotalsRow?.pending ?? 0),
  );

  return {
    numberOfCustomers,
    numberOfInvoices,
    totalPaidInvoices,
    totalPendingInvoices,
  };
}

export type InvoiceSortField = 'amount' | 'date' | 'status';
export type SortOrder = 'asc' | 'desc';

const INVOICE_ORDER_CLAUSES: Record<
  InvoiceSortField,
  Record<SortOrder, string>
> = {
  amount: {
    asc: 'invoices.amount ASC, invoices.date DESC, invoices.id DESC',
    desc: 'invoices.amount DESC, invoices.date DESC, invoices.id DESC',
  },
  date: {
    asc: 'invoices.date ASC, invoices.id ASC',
    desc: 'invoices.date DESC, invoices.id DESC',
  },
  status: {
    asc: "CASE WHEN invoices.status = 'paid' THEN 0 ELSE 1 END ASC, invoices.date DESC, invoices.id DESC",
    desc: "CASE WHEN invoices.status = 'paid' THEN 0 ELSE 1 END DESC, invoices.date DESC, invoices.id DESC",
  },
};

export async function fetchFilteredInvoices(
  query: string,
  currentPage: number,
  sort: InvoiceSortField = 'date',
  order: SortOrder = 'desc',
): Promise<InvoicesTable[]> {
  await verifySession();
  const offset = (Math.max(currentPage, 1) - 1) * ITEMS_PER_PAGE;
  const search = `%${query.trim()}%`;
  const orderByClause =
    INVOICE_ORDER_CLAUSES[sort]?.[order] ?? INVOICE_ORDER_CLAUSES.date.desc;

  const rows = await queryAll<InvoicesTable>(
    `SELECT
       invoices.id,
       invoices.customer_id,
       invoices.amount,
       invoices.date,
       invoices.status,
       customers.name,
       customers.email,
       customers.image_url
     FROM invoices
     JOIN customers ON invoices.customer_id = customers.id
     WHERE
       LOWER(customers.name) LIKE LOWER(?) OR
       LOWER(customers.email) LIKE LOWER(?) OR
       CAST(ROUND(invoices.amount / 100.0, 2) AS TEXT) LIKE ? OR
       invoices.date LIKE ? OR
       LOWER(invoices.status) LIKE LOWER(?)
     ORDER BY ${orderByClause}
     LIMIT ? OFFSET ?`,
    [search, search, search, search, search, ITEMS_PER_PAGE, offset],
  );

  return rows.map((row) => ({
    id: String(row.id),
    customer_id: String(row.customer_id),
    amount: Number(row.amount),
    date: String(row.date),
    status: row.status === 'paid' ? 'paid' : 'pending',
    name: String(row.name),
    email: String(row.email),
    image_url: String(row.image_url),
  }));
}

export async function fetchInvoicesPages(query: string): Promise<number> {
  await verifySession();
  const search = `%${query.trim()}%`;

  const row = await queryOne<{ count: number | string }>(
    `SELECT COUNT(*) AS count
     FROM invoices
     JOIN customers ON invoices.customer_id = customers.id
     WHERE
       LOWER(customers.name) LIKE LOWER(?) OR
       LOWER(customers.email) LIKE LOWER(?) OR
       CAST(ROUND(invoices.amount / 100.0, 2) AS TEXT) LIKE ? OR
       invoices.date LIKE ? OR
       LOWER(invoices.status) LIKE LOWER(?)`,
    [search, search, search, search, search],
  );

  const totalItems = Number(row?.count ?? 0);
  return Math.max(Math.ceil(totalItems / ITEMS_PER_PAGE), 1);
}

export async function fetchInvoiceById(
  id: string,
): Promise<InvoiceForm | undefined> {
  await verifySession();
  const row = await queryOne<{
    id: string;
    customer_id: string;
    amount: number | string;
    status: string;
  }>(
    `SELECT id, customer_id, amount, status
     FROM invoices
     WHERE id = ?`,
    [id],
  );

  if (!row) {
    return undefined;
  }

  return {
    id: String(row.id),
    customer_id: String(row.customer_id),
    amount: Number(row.amount) / 100,
    status: row.status === 'paid' ? 'paid' : 'pending',
  };
}

export async function fetchCustomers(): Promise<CustomerField[]> {
  await verifySession();
  const rows = await queryAll<CustomerField>(
    'SELECT id, name FROM customers ORDER BY name ASC',
  );

  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
  }));
}

export type CustomerSortField =
  | 'name'
  | 'total_invoices'
  | 'total_pending'
  | 'total_paid';

const CUSTOMER_ORDER_CLAUSES: Record<
  CustomerSortField,
  Record<SortOrder, string>
> = {
  name: {
    asc: 'LOWER(customers.name) ASC',
    desc: 'LOWER(customers.name) DESC',
  },
  total_invoices: {
    asc: 'total_invoices ASC, LOWER(customers.name) ASC',
    desc: 'total_invoices DESC, LOWER(customers.name) ASC',
  },
  total_pending: {
    asc: 'total_pending ASC, LOWER(customers.name) ASC',
    desc: 'total_pending DESC, LOWER(customers.name) ASC',
  },
  total_paid: {
    asc: 'total_paid ASC, LOWER(customers.name) ASC',
    desc: 'total_paid DESC, LOWER(customers.name) ASC',
  },
};

export async function fetchFilteredCustomers(
  query: string,
  sort: CustomerSortField = 'name',
  order: SortOrder = 'asc',
): Promise<FormattedCustomersTable[]> {
  await verifySession();
  const search = `%${query.trim()}%`;
  const orderByClause =
    CUSTOMER_ORDER_CLAUSES[sort]?.[order] ?? CUSTOMER_ORDER_CLAUSES.name.asc;

  const rows = await queryAll<CustomersTableType>(
    `SELECT
       customers.id,
       customers.name,
       customers.email,
       customers.image_url,
       COUNT(invoices.id) AS total_invoices,
       COALESCE(SUM(CASE WHEN invoices.status = 'pending' THEN invoices.amount ELSE 0 END), 0) AS total_pending,
       COALESCE(SUM(CASE WHEN invoices.status = 'paid' THEN invoices.amount ELSE 0 END), 0) AS total_paid
     FROM customers
     LEFT JOIN invoices ON customers.id = invoices.customer_id
     WHERE
       LOWER(customers.name) LIKE LOWER(?) OR
       LOWER(customers.email) LIKE LOWER(?)
     GROUP BY customers.id, customers.name, customers.email, customers.image_url
     ORDER BY ${orderByClause}`,
    [search, search],
  );

  return rows.map((customer) => ({
    id: String(customer.id),
    name: String(customer.name),
    email: String(customer.email),
    image_url: String(customer.image_url),
    total_invoices: Number(customer.total_invoices),
    total_pending: formatCurrency(Number(customer.total_pending)),
    total_paid: formatCurrency(Number(customer.total_paid)),
  }));
}
