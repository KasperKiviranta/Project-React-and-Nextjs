import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fetchCustomers } from '@/app/lib/data';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import Form from '@/app/ui/invoices/create-form';

export const metadata: Metadata = {
  title: 'Create Invoice',
};

async function CreateInvoiceFormWrapper() {
  const customers = await fetchCustomers();
  return <Form customers={customers} />;
}

export default function Page() {
  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Invoices', href: '/dashboard/invoices' },
          {
            label: 'Create Invoice',
            href: '/dashboard/invoices/create',
            active: true,
          },
        ]}
      />
      <Suspense
        fallback={<div className="h-72 w-full animate-pulse rounded-md bg-gray-100" />}
      >
        <CreateInvoiceFormWrapper />
      </Suspense>
    </main>
  );
}
