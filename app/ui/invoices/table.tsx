import {
  InvoiceSortField,
  SortOrder,
  fetchFilteredInvoices,
} from '@/app/lib/data';
import { formatCurrency, formatDateToLocal } from '@/app/lib/utils';
import { CustomerAvatar } from '@/app/ui/customer-avatar';
import { DeleteInvoice, UpdateInvoice } from '@/app/ui/invoices/buttons';
import InvoiceStatus from '@/app/ui/invoices/status';
import SortableHeader from '@/app/ui/sortable-header';

export default async function InvoicesTable({
  query,
  currentPage,
  sort,
  order,
}: {
  query: string;
  currentPage: number;
  sort: InvoiceSortField;
  order: SortOrder;
}) {
  const invoices = await fetchFilteredInvoices(query, currentPage, sort, order);

  return (
    <div className="mt-6 flow-root">
      <div className="inline-block min-w-full align-middle">
        <div className="rounded-lg bg-gray-50 p-2 md:pt-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 px-1 pt-1 md:hidden">
            <span className="text-xs font-medium text-gray-500">Sort by:</span>
            <SortableHeader
              field="amount"
              label="Amount"
              defaultOrder="desc"
              resetPage
              variant="pill"
            />
            <SortableHeader
              field="date"
              label="Date"
              defaultOrder="desc"
              resetPage
              variant="pill"
            />
            <SortableHeader
              field="status"
              label="Status"
              defaultOrder="asc"
              resetPage
              variant="pill"
            />
          </div>
          <div className="md:hidden">
            {invoices.map((invoice) => (
              <div
                key={invoice.id}
                className="mb-2 w-full rounded-md bg-white p-4"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div>
                    <div className="mb-2 flex items-center gap-3">
                      <CustomerAvatar
                        name={invoice.name}
                        color={invoice.image_url}
                        size={28}
                      />
                      <p>{invoice.name}</p>
                    </div>
                    <p className="text-sm text-gray-500">{invoice.email}</p>
                  </div>
                  <InvoiceStatus status={invoice.status} />
                </div>
                <div className="flex w-full items-center justify-between pt-4">
                  <div>
                    <p className="text-xl font-medium">
                      {formatCurrency(invoice.amount)}
                    </p>
                    <p>{formatDateToLocal(invoice.date)}</p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <UpdateInvoice id={invoice.id} />
                    <DeleteInvoice id={invoice.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <table className="hidden min-w-full text-gray-900 md:table">
            <thead className="rounded-lg text-left text-sm font-normal">
              <tr>
                <th scope="col" className="px-4 py-5 font-medium sm:pl-6">
                  Customer
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  Email
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  <SortableHeader
                    field="amount"
                    label="Amount"
                    defaultOrder="desc"
                    resetPage
                  />
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  <SortableHeader
                    field="date"
                    label="Date"
                    defaultOrder="desc"
                    resetPage
                  />
                </th>
                <th scope="col" className="px-3 py-5 font-medium">
                  <SortableHeader
                    field="status"
                    label="Status"
                    defaultOrder="asc"
                    resetPage
                  />
                </th>
                <th scope="col" className="relative py-3 pl-6 pr-3">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="w-full border-b border-gray-100 py-3 text-sm last-of-type:border-none [&:first-child>td:first-child]:rounded-tl-lg [&:first-child>td:last-child]:rounded-tr-lg [&:last-child>td:first-child]:rounded-bl-lg [&:last-child>td:last-child]:rounded-br-lg"
                >
                  <td className="whitespace-nowrap py-3 pl-6 pr-3">
                    <div className="flex items-center gap-3">
                      <CustomerAvatar
                        name={invoice.name}
                        color={invoice.image_url}
                        size={28}
                      />
                      <p>{invoice.name}</p>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {invoice.email}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatCurrency(invoice.amount)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    {formatDateToLocal(invoice.date)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <InvoiceStatus status={invoice.status} />
                  </td>
                  <td className="whitespace-nowrap py-3 pl-6 pr-3">
                    <div className="flex justify-end gap-3">
                      <UpdateInvoice id={invoice.id} />
                      <DeleteInvoice id={invoice.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {invoices.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">
              No matching invoices found.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
