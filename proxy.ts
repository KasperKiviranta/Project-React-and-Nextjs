import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  decryptSession,
} from '@/app/lib/session-token';

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await decryptSession(token);

  const isOnDashboard = pathname.startsWith('/dashboard');
  const isOnLogin = pathname === '/login';

  if (isOnDashboard && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isOnLogin && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$|.*\\.svg$|favicon\\.ico$).*)'],
};
