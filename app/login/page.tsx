import AcmeLogo from '@/app/ui/acme-logo';
import Link from 'next/link';
import { lusitana } from '@/app/ui/fonts';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-[400px] space-y-4">
        <div className="flex h-20 w-full items-end rounded-lg bg-blue-500 p-3 md:h-36">
          <AcmeLogo />
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h1 className={`${lusitana.className} mb-3 text-2xl text-gray-900`}>
            Please log in to continue.
          </h1>
          <p className="mb-6 text-sm text-gray-600">
            Authentication will be connected in an upcoming step.
          </p>
          <Link
            href="/"
            className="inline-flex rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-400"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
