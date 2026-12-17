import { randomBytes } from 'node:crypto';
import { hashPassword } from '../utils/crypto.js';
import { pool, withTransaction } from '../config/database.js';

async function seedDemo() {
  const validTarget = process.env.DB_HOST === 'database' ||
    (process.env.NODE_ENV === 'test' && process.env.DB_HOST === '127.0.0.1' && process.env.DB_PORT !== '3306' && !!process.env.DB_PORT);
  if (process.env.DB_NAME !== 'minibank' || !validTarget) {
    throw new Error('Use only the local Compose demo database');
  }
  const password = randomBytes(18).toString('base64url');
  const hash = await hashPassword(password);
  await withTransaction(async conn => {
    const [existing] = await conn.query('SELECT tenant_id FROM fintech_tenant LIMIT 1');
    if (Array.isArray(existing) && existing.length) throw new Error('Demo requires an empty database');
    await conn.query("INSERT INTO fintech_tenant (tenant_id,tenant_code,tenant_name,status) VALUES (1,'LAB','Demo Bank','Active')");
    await conn.query("INSERT INTO fintech_branch (branch_id,tenant_id,branch_name) VALUES (1,1,'Lab')");
    await conn.query("INSERT INTO fintech_account_type (account_type_id,tenant_id,account_code,account_name) VALUES (3,1,'LAB','Practice')");
    await conn.query("INSERT INTO fintech_role (role_id,tenant_id,role_name) VALUES (2,1,'BankAdmin')");
    await conn.execute("INSERT INTO fintech_user (user_id,tenant_id,employee_no,email,first_name,password_hash,status) VALUES (1,1,'LAB01','staff@example.org','Demo',?,'Active')", [hash]);
    await conn.query('INSERT INTO fintech_user_role (user_id,role_id) VALUES (1,2)');
  });
  console.log('Local staff sign-in for staff@example.org. Save this one-time display privately.', password);
}

seedDemo().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool?.end());
