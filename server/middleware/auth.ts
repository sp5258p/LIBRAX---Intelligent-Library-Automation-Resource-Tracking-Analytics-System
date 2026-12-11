import type { NextFunction, Request, Response } from 'express';
import type { ObjectId } from 'mongodb';
import { getCollections, type UserDoc } from '../db/mongo.ts';
import { hashToken } from '../utils/security.ts';

export const SESSION_COOKIE_NAME = 'librax_session';

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'admin' | 'librarian' | 'student';
  status: 'active' | 'inactive';
  verified: boolean;
  memberId: string;
  avatar: string | null;
}

export interface AuthedRequest extends Request {
  authUser?: SafeUser;
  authUserId?: ObjectId;
  sessionTokenHash?: string;
}

export function sanitizeUser(user: UserDoc): SafeUser {
  return {
    id: user._id ? user._id.toHexString() : '',
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
    status: user.status,
    verified: user.verified,
    memberId: user.memberId,
    avatar: user.avatar ?? null,
  };
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function extractSessionToken(req: Request): { token: string | null; fromCookie: boolean } {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return { token, fromCookie: false };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) return { token: cookieToken, fromCookie: true };
  return { token: null, fromCookie: false };
}

export function setSessionCookie(res: Response, rawToken: string, rememberMe: boolean): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
  ];
  if (rememberMe) {
    parts.push(`Max-Age=${30 * 24 * 60 * 60}`);
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res: Response): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=None',
    'Partitioned',
    'Max-Age=0',
  ];
  res.setHeader('Set-Cookie', parts.join('; '));
}

function verifyMutationOrigin(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (typeof origin === 'string' && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return false;
}

export async function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = extractSessionToken(req);
    if (!token) {
      next();
      return;
    }
    const cols = await getCollections();
    const tokenHash = hashToken(token);
    const session = await cols.sessions.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });
    if (!session) {
      next();
      return;
    }
    const user = await cols.users.findOne({ _id: session.userId, status: 'active' });
    if (user && user._id) {
      req.authUser = sanitizeUser(user);
      req.authUserId = user._id;
      req.sessionTokenHash = tokenHash;
    }
    next();
  } catch {
    next();
  }
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token, fromCookie } = extractSessionToken(req);
    if (!token) {
      res.status(401).json({ success: false, message: 'Login required.' });
      return;
    }
    if (fromCookie && !verifyMutationOrigin(req)) {
      res.status(403).json({ success: false, message: 'Invalid request origin.' });
      return;
    }
    const cols = await getCollections();
    const tokenHash = hashToken(token);
    const session = await cols.sessions.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });
    if (!session) {
      res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
      return;
    }
    const user = await cols.users.findOne({ _id: session.userId, status: 'active' });
    if (!user || !user._id) {
      res.status(401).json({ success: false, message: 'Account not found or inactive.' });
      return;
    }
    req.authUser = sanitizeUser(user);
    req.authUserId = user._id;
    req.sessionTokenHash = tokenHash;
    next();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Database connection unavailable.';
    res.status(503).json({ success: false, message: msg });
  }
}

export function requireAdminOrLibrarian(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ success: false, message: 'Login required.' });
    return;
  }
  if (req.authUser.role !== 'admin' && req.authUser.role !== 'librarian') {
    res.status(403).json({ success: false, message: 'Permission denied. Admin or librarian access required.' });
    return;
  }
  next();
}
