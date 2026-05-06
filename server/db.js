import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'snk_runner',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

export async function getUserState(userId) {
  const [[user]] = await pool.execute(
    'SELECT id, username, coins, created_at AS createdAt FROM users WHERE id = ?',
    [userId]
  );
  if (!user) return null;
  const [skills] = await pool.execute(
    'SELECT skill_id AS id FROM user_skills WHERE user_id = ? ORDER BY purchased_at ASC',
    [userId]
  );
  return {
    user: {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt
    },
    economy: {
      coins: Number(user.coins) || 0,
      owned: skills.map((item) => item.id)
    }
  };
}
