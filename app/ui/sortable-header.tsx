'use client';

import {
  ArrowsUpDownIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { SortOrder } from '@/app/lib/data';

export default function SortableHeader({
  field,
  label,
  defaultOrder,
  initialSort = 'date',
  initialOrder = 'desc',
  resetPage = false,
  variant = 'table',
}: {
  field: string;
  label: string;
  defaultOrder: SortOrder;
  initialSort?: string;
  initialOrder?: SortOrder;
  resetPage?: boolean;
  variant?: 'table' | 'pill';
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get('sort') || initialSort;
  const currentOrder = searchParams.get('order') || initialOrder;
  const isActive = currentSort === field;
  const nextOrder: SortOrder = isActive
    ? currentOrder === 'asc'
      ? 'desc'
      : 'asc'
    : defaultOrder;

  const params = new URLSearchParams(searchParams);
  params.set('sort', field);
  params.set('order', nextOrder);
  if (resetPage || params.has('page')) {
    params.set('page', '1');
  }
  const href = `${pathname}?${params.toString()}`;

  const icon = isActive ? (
    currentOrder === 'asc' ? (
      <ChevronUpIcon className="h-4 w-4 text-blue-600" />
    ) : (
      <ChevronDownIcon className="h-4 w-4 text-blue-600" />
    )
  ) : (
    <ArrowsUpDownIcon className="h-4 w-4 text-gray-400" />
  );

  if (variant === 'pill') {
    return (
      <Link
        href={href}
        className={clsx(
          'inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
          isActive
            ? 'border-blue-200 bg-blue-50 text-blue-700'
            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-100',
        )}
      >
        <span>{label}</span>
        {icon}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={clsx(
        'inline-flex items-center gap-1.5 transition-colors hover:text-blue-600',
        isActive ? 'font-semibold text-blue-600' : 'text-gray-900',
      )}
    >
      <span>{label}</span>
      {icon}
    </Link>
  );
}
