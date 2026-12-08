import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  CustomerSortField,
  SortOrder,
  fetchFilteredCustomers,
} from '@/app/lib/data';
import CustomersTable from '@/app/ui/customers/table';
import { lusitana } from '@/app/ui/fonts';
import Search from '@/app/ui/search';
import { CustomersTableSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Customers',
};

const VALID_SORTS = new Set<CustomerSortField>([
  'name',
  'total_invoices',
  'total_pending',
  'total_paid',
]);
const VALID_ORDERS = new Set<SortOrder>(['asc', 'desc']);

async function CustomersContent({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; sort?: string; order?: string }>;
}) {
  const params = await searchParams;
  const query = params.query ?? '';
  const sort: CustomerSortField = VALID_SORTS.has(
    params.sort as CustomerSortField,
  )
    ? (params.sort as CustomerSortField)
    : 'name';
  const order: SortOrder = VALID_ORDERS.has(params.order as SortOrder)
    ? (params.order as SortOrder)
    : 'asc';
  const customers = await fetchFilteredCustomers(query, sort, order);
  return <CustomersTable customers={customers} />;
}

export default function CustomersPage(props: PageProps<'/dashboard/customers'>) {
  return (
    <div className="w-full">
      <h1 className={`${lusitana.className} mb-8 text-xl md:text-2xl`}>
        Customers
      </h1>
      <Suspense fallback={<div className="h-10 w-full rounded-md bg-gray-100" />}>
        <Search placeholder="Search customers..." />
      </Suspense>
      <Suspense fallback={<CustomersTableSkeleton />}>
        <CustomersContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
