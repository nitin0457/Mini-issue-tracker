import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAME = 'token';

export const cookieOptions = {
  httpOnly: true, // not readable by JavaScript
  sameSite: 'strict', // not sent on cross-site requests (CSRF protection)
  secure: env.cookieSecure,
  path: '/',
};

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
}

export function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user.id, ver: user.tokenVersion }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
  // keep the cookie lifetime identical to the token lifetime
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, expires: new Date(exp * 1000) });
}
