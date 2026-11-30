import Link from 'next/link';
import { lusitana } from '@/app/ui/fonts';

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className={`${lusitana.className} text-2xl text-gray-900`}>
            Dashboard
          </h1>
          <Link
            href="/"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Home
          </Link>
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-600">
            Dashboard starter page. Invoices, customers, and database data will be added next.
          </p>
        </div>
      </div>
    </main>
  );
}
