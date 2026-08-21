import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('neon.tech')
    ? { rejectUnauthorized: false }
    : undefined,
});

/**
 * Funciones de conexión a base de datos
 */
export async function getPoolConnection() {
  return pool.connect();
}

export async function testConnection() {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT NOW()');
    return { success: true, timestamp: result.rows[0] };
  } finally {
    client.release();
  }
}

export { pool };
