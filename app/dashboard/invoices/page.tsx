import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  InvoiceSortField,
  SortOrder,
  fetchInvoicesPages,
} from '@/app/lib/data';
import { lusitana } from '@/app/ui/fonts';
import { CreateInvoice } from '@/app/ui/invoices/buttons';
import Pagination from '@/app/ui/invoices/pagination';
import Table from '@/app/ui/invoices/table';
import Search from '@/app/ui/search';
import { InvoicesTableSkeleton } from '@/app/ui/skeletons';

export const metadata: Metadata = {
  title: 'Invoices',
};

const VALID_SORTS = new Set<InvoiceSortField>(['amount', 'date', 'status']);
const VALID_ORDERS = new Set<SortOrder>(['asc', 'desc']);

async function InvoicesContent({
  searchParams,
}: {
  searchParams: Promise<{
    query?: string;
    page?: string;
    sort?: string;
    order?: string;
  }>;
}) {
  const params = await searchParams;
  const query = params?.query || '';
  const currentPage = Number(params?.page) || 1;
  const sort: InvoiceSortField = VALID_SORTS.has(
    params?.sort as InvoiceSortField,
  )
    ? (params.sort as InvoiceSortField)
    : 'date';
  const order: SortOrder = VALID_ORDERS.has(params?.order as SortOrder)
    ? (params.order as SortOrder)
    : 'desc';
  const totalPages = await fetchInvoicesPages(query);

  return (
    <>
      <Table
        query={query}
        currentPage={currentPage}
        sort={sort}
        order={order}
      />
      <div className="mt-5 flex w-full justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </>
  );
}

export default function Page(props: PageProps<'/dashboard/invoices'>) {
  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <h1 className={`${lusitana.className} text-2xl`}>Invoices</h1>
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        <Suspense
          fallback={<div className="h-10 flex-1 rounded-md bg-gray-100" />}
        >
          <Search placeholder="Search invoices..." />
        </Suspense>
        <CreateInvoice />
      </div>
      <Suspense fallback={<InvoicesTableSkeleton />}>
        <InvoicesContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
