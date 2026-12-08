import AcmeLogo from '@/app/ui/acme-logo';
import {
  ArrowRightIcon,
  BanknotesIcon,
  ChartBarIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import { lusitana } from '@/app/ui/fonts';

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col p-6">
      <div className="flex h-20 shrink-0 items-end rounded-lg bg-blue-600 p-4 md:h-40">
        <AcmeLogo />
      </div>
      <div className="mt-4 flex grow flex-col gap-4 md:flex-row">
        <div className="flex flex-col justify-center gap-6 rounded-lg bg-gray-50 px-6 py-10 md:w-2/5 md:px-14">
          <h1
            className={`${lusitana.className} text-2xl font-bold text-gray-900 md:text-4xl md:leading-tight`}
          >
            Manage invoices, customers, and revenue in one place.
          </h1>
          <p className="text-base text-gray-600">
            Track paid and pending invoices, monitor monthly revenue, and manage
            customer billing from a secure dashboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="flex items-center gap-3 self-start rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500 md:text-base"
            >
              <span>Log in</span>
              <ArrowRightIcon className="w-5" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 md:text-base"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-center rounded-lg bg-gray-50 p-6 md:w-3/5 md:px-16 md:py-12">
          <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">
                  Acme Financial Workspace
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                  Live SQLite DB
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                Sign in to view live totals, search invoices, and create or
                update billing records.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <BanknotesIcon className="h-6 w-6 text-blue-600" />
              <h2 className="mt-3 font-semibold text-gray-900">
                Invoice Tracking
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Create, edit, search, and settle customer invoices.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <ChartBarIcon className="h-6 w-6 text-blue-600" />
              <h2 className="mt-3 font-semibold text-gray-900">
                Revenue Insights
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Monitor 12-month revenue trends and customer balances.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2">
              <div className="flex items-center gap-3">
                <ShieldCheckIcon className="h-6 w-6 shrink-0 text-blue-600" />
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Protected Dashboard
                  </h2>
                  <p className="text-sm text-gray-600">
                    Demo login: user@nextmail.com / 123456
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
