import jwt from 'jsonwebtoken';
import { getUserState } from './db.js';

const COOKIE_NAME = 'snk_token';
const DEFAULT_SESSION_TTL = '2h';
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 2;
const MIN_JWT_SECRET_LENGTH = 32;

function getJwtSecret() {
  return process.env.JWT_SECRET || '';
}

export function assertSessionConfig() {
  const secret = getJwtSecret();
  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`Configura JWT_SECRET en .env con al menos ${MIN_JWT_SECRET_LENGTH} caracteres.`);
  }
  if (process.env.NODE_ENV === 'production' && /local|xampp|cambiar/i.test(secret)) {
    throw new Error('JWT_SECRET usa un valor local. Cambialo por un secreto privado antes de publicar.');
  }
}

export function signToken(user) {
  // JWT_SECRET firma el token de sesion que viaja en la cookie httpOnly.
  // No cifra datos: evita que un cliente pueda falsificar usuario o sesion.
  return jwt.sign(
    { sub: String(user.id), username: user.username },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_SESSION_TTL }
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: SESSION_MAX_AGE_MS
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
    const payload = jwt.verify(token, getJwtSecret());
    const state = await getUserState(payload.sub);
    if (!state) return res.status(401).json({ error: 'Usuario no valido' });
    req.auth = { userId: Number(payload.sub), state };
    next();
  } catch {
    return res.status(401).json({ error: 'Sesion invalida o expirada' });
  }
}
