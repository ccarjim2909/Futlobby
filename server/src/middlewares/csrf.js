import crypto from 'node:crypto';
import { doubleCsrf } from 'csrf-csrf';
import { JWT_SECRET, NODE_ENV } from '../config/index.js';

const esProduccion = NODE_ENV === 'production';

const CSRF_SECRET =
  process.env.CSRF_SECRET ||
  crypto.createHmac('sha256', JWT_SECRET).update('csrf').digest('hex');

const SID_COOKIE = 'sid';

export function asegurarSid(req, res, next) {
  if (!req.cookies?.[SID_COOKIE]) {
    const sid = crypto.randomBytes(24).toString('hex');
    res.cookie(SID_COOKIE, sid, {
      httpOnly: true,
      sameSite: 'strict',
      secure: esProduccion,
    });
    req.cookies = { ...req.cookies, [SID_COOKIE]: sid };
  }
  return next();
}

export const { doubleCsrfProtection, generateToken: generateCsrfToken } = doubleCsrf({
  getSecret: () => CSRF_SECRET,
  getSessionIdentifier: (req) => req.cookies?.[SID_COOKIE] ?? '',
  cookieName: esProduccion ? '__Host-csrf' : 'csrf',
  cookieOptions: {
    httpOnly: true,
    sameSite: 'strict',
    secure: esProduccion,
    path: '/',
  },
  getCsrfTokenFromRequest: (req) => req.headers['x-csrf-token'],
  errorConfig: {
    statusCode: 403,
    message: 'Token CSRF no válido o ausente',
    code: 'EBADCSRFTOKEN',
  },
});
