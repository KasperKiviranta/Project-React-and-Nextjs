import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SessionUser } from '@/app/lib/definitions';
import {
  SESSION_COOKIE_NAME,
  decryptSession,
  encryptSession,
} from '@/app/lib/session-token';

export async function createSession(user: SessionUser) {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const token = await encryptSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    expiresAt,
  });
  const headerStore = await headers();
  const isHttps =
    headerStore.get('x-forwarded-proto') === 'https' ||
    process.env.COOKIE_SECURE === 'true';
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    expires: new Date(expiresAt),
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await decryptSession(token);
  if (!payload) {
    return null;
  }
  return {
    id: payload.userId,
    email: payload.email,
    name: payload.name,
  };
}

export async function verifySession(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) {
    redirect('/login');
  }
  return user;
}
