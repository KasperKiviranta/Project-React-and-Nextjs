import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { fetchCustomers, fetchInvoiceById } from '@/app/lib/data';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import EditInvoiceForm from '@/app/ui/invoices/edit-form';

export const metadata: Metadata = {
  title: 'Edit Invoice',
};

async function EditInvoiceFormWrapper({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [invoice, customers] = await Promise.all([
    fetchInvoiceById(id),
    fetchCustomers(),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Invoices', href: '/dashboard/invoices' },
          {
            label: 'Edit Invoice',
            href: `/dashboard/invoices/${id}/edit`,
            active: true,
          },
        ]}
      />
      <EditInvoiceForm invoice={invoice} customers={customers} />
    </>
  );
}

export default function Page(
  props: PageProps<'/dashboard/invoices/[id]/edit'>,
) {
  return (
    <main>
      <Suspense
        fallback={<div className="h-80 w-full animate-pulse rounded-md bg-gray-100" />}
      >
        <EditInvoiceFormWrapper params={props.params} />
      </Suspense>
    </main>
  );
}
