import { PowerIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { Suspense } from 'react';
import { logout } from '@/app/lib/actions';
import { getSession } from '@/app/lib/session';
import AcmeLogo from '@/app/ui/acme-logo';
import NavLinks from '@/app/ui/dashboard/nav-links';

async function UserBadge() {
  const user = await getSession();
  if (!user) {
    return null;
  }
  return (
    <div className="hidden rounded-md bg-gray-50 px-3 py-2 text-xs text-gray-600 md:block">
      <p className="truncate font-medium text-gray-900">{user.name}</p>
      <p className="truncate">{user.email}</p>
    </div>
  );
}

export default function SideNav() {
  return (
    <div className="flex h-full flex-col px-3 py-4 md:px-2">
      <Link
        className="mb-2 flex h-20 items-end justify-start rounded-md bg-blue-600 p-4 md:h-40"
        href="/"
      >
        <div className="w-32 text-white md:w-40">
          <AcmeLogo />
        </div>
      </Link>
      <div className="flex grow flex-row justify-between space-x-2 md:flex-col md:space-x-0 md:space-y-2">
        <Suspense
          fallback={
            <div className="flex grow flex-row gap-2 md:flex-none md:flex-col">
              <div className="h-[48px] grow rounded-md bg-gray-50 md:grow-0" />
              <div className="h-[48px] grow rounded-md bg-gray-50 md:grow-0" />
              <div className="h-[48px] grow rounded-md bg-gray-50 md:grow-0" />
            </div>
          }
        >
          <NavLinks />
        </Suspense>
        <div className="hidden h-auto w-full grow rounded-md bg-gray-50 md:block" />
        <Suspense fallback={null}>
          <UserBadge />
        </Suspense>
        <form action={logout}>
          <button
            type="submit"
            className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3"
          >
            <PowerIcon className="w-6" />
            <div className="hidden md:block">Sign Out</div>
          </button>
        </form>
      </div>
    </div>
  );
}
