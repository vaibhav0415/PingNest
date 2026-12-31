import type { RequestHandler } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { HttpError } from '../utils/http-error';

/** Resolves a token to a user ID, or throws if the token is not valid. */
export type VerifyToken = (token: string) => Promise<string>;

export function createSupabaseVerifier(supabaseUrl: string): VerifyToken {
  const issuer = new URL('/auth/v1', supabaseUrl).href;
  const keys = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

  return async (token) => {
    const { payload } = await jwtVerify(token, keys, { issuer, audience: 'authenticated' });
    if (!payload.sub) throw new Error('Token has no subject');
    return payload.sub;
  };
}

export const requireAuth =
  (verify: VerifyToken): RequestHandler =>
  async (req, res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    const userId = scheme === 'Bearer' && token ? await verify(token).catch(() => null) : null;

    if (!userId) {
      next(new HttpError(401, 'UNAUTHORIZED', 'Please log in'));
      return;
    }
    res.locals.userId = userId;
    next();
  };
