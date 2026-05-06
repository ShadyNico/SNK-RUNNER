import jwt from 'jsonwebtoken';
import { getUserState } from './db.js';

const COOKIE_NAME = 'snk_token';

export function signToken(user) {
  return jwt.sign(
    { sub: String(user.id), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 1000 * 60 * 60 * 2
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true'
  });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ error: 'Sesion requerida' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const state = await getUserState(payload.sub);
    if (!state) return res.status(401).json({ error: 'Usuario no valido' });
    req.auth = { userId: Number(payload.sub), state };
    next();
  } catch {
    return res.status(401).json({ error: 'Sesion invalida o expirada' });
  }
}
