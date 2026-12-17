import mysql, { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { env } from './env.js';
import { logger } from './logger.js';

export let pool: Pool;
let isConnected = false;

export function initDatabase(): Pool {
  if (pool) return pool;

  pool = mysql.createPool({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    waitForConnections: true,
    connectionLimit: env.DB_CONNECTION_LIMIT,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    decimalNumbers: true,
    timezone: '+00:00',
  });

  return pool;
}

export const checkDbConnection = testConnection;

export async function testConnection(): Promise<boolean> {
  try {
    const p = initDatabase();
    const conn = await p.getConnection();
    await conn.ping();
    conn.release();
    isConnected = true;
    logger.info('✅ MySQL Database connected successfully.', {
      database: env.DB_NAME,
      host: env.DB_HOST,
    });
    return true;
  } catch (error: any) {
    logger.warn('⚠️  MySQL Database connection failed (Running in resilient mode):', {
      message: error.message,
      code: error.code,
    });
    isConnected = false;
    return false;
  }
}

export function getIsDatabaseConnected(): boolean {
  return isConnected;
}

/**
 * Execute a SQL query with parameter binding (prevents SQL injection)
 */
export async function query<T = any>(
  sql: string,
  params: any[] = []
): Promise<T> {
  const p = initDatabase();
  try {
    const [rows] = await p.execute(sql, params);
    return rows as T;
  } catch (err: any) {
    logger.error('Database Query Error:', { sql, params, error: err.message });
    throw err;
  }
}

/**
 * Run a transactional block atomically with ACID guarantees (COMMIT / ROLLBACK)
 */
export async function withTransaction<T>(
  callback: (connection: PoolConnection) => Promise<T>
): Promise<T> {
  const p = initDatabase();
  const connection = await p.getConnection();
  await connection.beginTransaction();

  try {
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    logger.error('Transaction rolled back due to error:', error);
    throw error;
  } finally {
    connection.release();
  }
}

export default {
  initDatabase,
  testConnection,
  getIsDatabaseConnected,
  query,
  withTransaction,
};
