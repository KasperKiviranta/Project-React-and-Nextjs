import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE_NAME = 'acme_session';

export type SessionPayload = {
  userId: string;
  email: string;
  name: string;
  expiresAt: number;
};

function getEncodedSecret() {
  const secret =
    process.env.AUTH_SECRET ?? 'dev-only-acme-session-secret-change-in-prod';
  return new TextEncoder().encode(secret);
}

export async function encryptSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getEncodedSecret());
}

export async function decryptSession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, getEncodedSecret(), {
      algorithms: ['HS256'],
    });
    if (
      typeof payload.userId !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.name !== 'string'
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      expiresAt: typeof payload.expiresAt === 'number' ? payload.expiresAt : 0,
    };
  } catch {
    return null;
  }
}
