import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { clearAuthCookie, requireAuth, setAuthCookie, signToken } from './auth.js';
import { getUserState, pool } from './db.js';
import { calculateReward, findSkill, MAX_COINS, SKILLS } from './skills.js';

const app = express();
const port = Number(process.env.PORT || 3001);
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  throw new Error('Configura JWT_SECRET en .env con un valor largo y privado.');
}

app.use(helmet());
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.type('text').send('SNK Runner API activa. Prueba /api/health para validar MariaDB.');
});

function sanitizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

function validateCredentials(username, password) {
  const cleanUser = sanitizeUsername(username);
  const cleanPassword = String(password || '');
  if (!/^[a-z0-9_]{3,32}$/.test(cleanUser)) {
    return { error: 'Usuario: 3 a 32 caracteres, solo letras, numeros y guion bajo.' };
  }
  if (cleanPassword.length < 8 || cleanPassword.length > 72) {
    return { error: 'La contrasena debe tener entre 8 y 72 caracteres.' };
  }
  return { username: cleanUser, password: cleanPassword };
}

app.get('/api/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});

app.post('/api/auth/register', async (req, res) => {
  const credentials = validateCredentials(req.body.username, req.body.password);
  if (credentials.error) return res.status(400).json({ error: credentials.error });
  const passwordHash = await bcrypt.hash(credentials.password, 12);
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)',
      [credentials.username, passwordHash]
    );
    const state = await getUserState(result.insertId);
    setAuthCookie(res, signToken(state.user));
    res.status(201).json(state);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ese usuario ya existe.' });
    throw error;
  }
});

app.post('/api/auth/login', async (req, res) => {
  const credentials = validateCredentials(req.body.username, req.body.password);
  if (credentials.error) return res.status(400).json({ error: credentials.error });
  const [[user]] = await pool.execute(
    'SELECT id, username, password_hash FROM users WHERE username = ?',
    [credentials.username]
  );
  if (!user || !(await bcrypt.compare(credentials.password, user.password_hash))) {
    return res.status(401).json({ error: 'Usuario o contrasena incorrectos.' });
  }
  const state = await getUserState(user.id);
  setAuthCookie(res, signToken(state.user));
  res.json(state);
});

app.post('/api/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

app.get('/api/me', requireAuth, (req, res) => {
  res.json(req.auth.state);
});

app.get('/api/economy', requireAuth, (req, res) => {
  res.json(req.auth.state.economy);
});

app.post('/api/economy/purchase', requireAuth, async (req, res) => {
  const skill = findSkill(req.body.skillId);
  if (!skill) return res.status(400).json({ error: 'Habilidad no valida.' });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [[user]] = await connection.execute(
      'SELECT coins FROM users WHERE id = ? FOR UPDATE',
      [req.auth.userId]
    );
    const [[owned]] = await connection.execute(
      'SELECT skill_id FROM user_skills WHERE user_id = ? AND skill_id = ?',
      [req.auth.userId, skill.id]
    );
    if (owned) {
      await connection.rollback();
      return res.status(409).json({ error: 'La habilidad ya esta activa.' });
    }
    if (!user || Number(user.coins) < skill.cost) {
      await connection.rollback();
      return res.status(400).json({ error: 'Coins insuficientes.' });
    }
    await connection.execute('UPDATE users SET coins = coins - ? WHERE id = ?', [skill.cost, req.auth.userId]);
    await connection.execute('INSERT INTO user_skills (user_id, skill_id) VALUES (?, ?)', [req.auth.userId, skill.id]);
    await connection.commit();
    res.json({ ok: true, state: (await getUserState(req.auth.userId)).economy });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

app.post('/api/runs/award', requireAuth, async (req, res) => {
  const runId = String(req.body.runId || '');
  const score = Math.max(0, Math.floor(Number(req.body.score) || 0));
  const difficulty = ['cadete', 'soldado', 'veterano'].includes(req.body.difficulty) ? req.body.difficulty : 'soldado';
  const won = Boolean(req.body.won);
  if (!/^[0-9a-f-]{36}$/i.test(runId)) return res.status(400).json({ error: 'Carrera no valida.' });

  const awarded = calculateReward({ score, won, difficulty });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [insert] = await connection.execute(
      'INSERT IGNORE INTO user_runs (user_id, run_id, score, difficulty, won, awarded_coins) VALUES (?, ?, ?, ?, ?, ?)',
      [req.auth.userId, runId, score, difficulty, won ? 1 : 0, awarded]
    );
    if (insert.affectedRows === 0) {
      await connection.rollback();
      return res.json({ awarded: 0, state: (await getUserState(req.auth.userId)).economy, duplicate: true });
    }
    await connection.execute(
      'UPDATE users SET coins = LEAST(?, coins + ?) WHERE id = ?',
      [MAX_COINS, awarded, req.auth.userId]
    );
    await connection.commit();
    res.json({ awarded, state: (await getUserState(req.auth.userId)).economy });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

app.get('/api/ranking', requireAuth, async (req, res) => {
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const [rows] = await pool.execute(
    `SELECT
       u.username AS playerName,
       MAX(r.score) AS bestScore,
       SUM(r.awarded_coins) AS totalCoins,
       COUNT(r.id) AS runs,
       MAX(r.created_at) AS lastRunAt
     FROM users u
     INNER JOIN user_runs r ON r.user_id = u.id
     GROUP BY u.id, u.username
     ORDER BY bestScore DESC, totalCoins DESC, lastRunAt ASC
     LIMIT ?`,
    [limit]
  );
  res.json(rows.map((row) => ({
    playerName: row.playerName,
    bestScore: Number(row.bestScore) || 0,
    totalCoins: Number(row.totalCoins) || 0,
    runs: Number(row.runs) || 0,
    lastRunAt: row.lastRunAt
  })));
});

app.get('/api/skills', (_req, res) => {
  res.json(SKILLS);
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

app.listen(port, () => {
  console.log(`SNK API escuchando en http://127.0.0.1:${port}`);
});
