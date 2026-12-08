'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { execute, queryOne, verifyPassword } from '@/app/lib/db';
import {
  createSession,
  deleteSession,
  verifySession,
} from '@/app/lib/session';

const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const InvoiceFormSchema = z.object({
  id: z.string(),
  customerId: z.string().min(1, 'Please select a customer.'),
  amount: z.coerce
    .number()
    .gt(0, 'Please enter an amount greater than $0.'),
  status: z.enum(['pending', 'paid'], {
    error: 'Please select an invoice status.',
  }),
  date: z.string(),
});

const CreateInvoiceSchema = InvoiceFormSchema.omit({ id: true, date: true });
const UpdateInvoiceSchema = InvoiceFormSchema.omit({ id: true, date: true });

export type InvoiceFormState = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

function sanitizeCallbackUrl(raw: FormDataEntryValue | null): string {
  if (typeof raw !== 'string') {
    return '/dashboard';
  }
  if (!raw.startsWith('/') || raw.startsWith('//')) {
    return '/dashboard';
  }
  return raw;
}

export async function authenticate(
  _prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const parsed = LoginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return 'Invalid email or password format.';
  }

  const { email, password } = parsed.data;
  const user = await queryOne<{
    id: string;
    name: string;
    email: string;
    password: string;
  }>('SELECT id, name, email, password FROM users WHERE email = ?', [email]);

  if (!user || !verifyPassword(password, String(user.password))) {
    return 'Invalid credentials.';
  }

  await createSession({
    id: String(user.id),
    name: String(user.name),
    email: String(user.email),
  });

  const redirectTo = sanitizeCallbackUrl(formData.get('redirectTo'));
  redirect(redirectTo);
}

export async function logout() {
  await deleteSession();
  redirect('/login');
}

export async function createInvoice(
  _prevState: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  await verifySession();

  const validatedFields = CreateInvoiceSchema.safeParse({
    customerId: formData.get('customerId') ?? '',
    amount: formData.get('amount'),
    status: formData.get('status') ?? '',
  });

  if (!validatedFields.success) {
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = Math.round(amount * 100);
  const date = new Date().toISOString().split('T')[0];
  const id = randomUUID();

  try {
    await execute(
      'INSERT INTO invoices (id, customer_id, amount, status, date) VALUES (?, ?, ?, ?, ?)',
      [id, customerId, amountInCents, status, date],
    );
  } catch {
    return {
      message: 'Database Error: Failed to Create Invoice.',
    };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
  redirect('/dashboard/invoices');
}

export async function updateInvoice(
  id: string,
  _prevState: InvoiceFormState,
  formData: FormData,
): Promise<InvoiceFormState> {
  await verifySession();

  const validatedFields = UpdateInvoiceSchema.safeParse({
    customerId: formData.get('customerId') ?? '',
    amount: formData.get('amount'),
    status: formData.get('status') ?? '',
  });

  if (!validatedFields.success) {
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = Math.round(amount * 100);

  try {
    await execute(
      'UPDATE invoices SET customer_id = ?, amount = ?, status = ? WHERE id = ?',
      [customerId, amountInCents, status, id],
    );
  } catch {
    return {
      message: 'Database Error: Failed to Update Invoice.',
    };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
  redirect('/dashboard/invoices');
}

export async function deleteInvoice(id: string) {
  await verifySession();

  await execute('DELETE FROM invoices WHERE id = ?', [id]);

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
  revalidatePath('/dashboard/customers');
}
