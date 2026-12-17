import { query, getIsDatabaseConnected, withTransaction } from '../../config/database.js';
import { hashPassword, comparePassword } from '../../utils/crypto.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../config/jwt.js';
import { User, Customer } from '../../types/entities.js';

export class AuthService {
  /**
   * Staff & Admin Login (Super Admin, Branch Manager, Cashier, Loan Officer)
   */
  async loginStaff(email: string, plainPassword: string, tenantId?: number) {
    if (!getIsDatabaseConnected()) throw new Error('Database unavailable');

    const rows = await query<any[]>(
      `SELECT u.user_id, u.tenant_id, u.password_hash, u.status, u.email, u.branch_id, u.employee_no AS username, CONCAT_WS(' ',u.first_name,u.last_name) AS full_name, r.role_name
       FROM fintech_user u
       LEFT JOIN fintech_user_role ur ON u.user_id = ur.user_id
       LEFT JOIN fintech_role r ON ur.role_id = r.role_id AND r.tenant_id = u.tenant_id
       WHERE (u.email = ? OR u.employee_no = ?) AND u.tenant_id = ? LIMIT 1`,
      [email, email, tenantId ?? 1]
    );

    if (!rows || rows.length === 0) {
      throw new Error('Invalid email or password credentials');
    }

    const user = rows[0] as User & { role_name?: string };

    if (user.status !== 'Active') {
      throw new Error(`Account is ${user.status}. Please contact system administrator.`);
    }

    // Compare password hash
    let isValidPassword = false;
    if (user.password_hash) {
      isValidPassword = await comparePassword(plainPassword, user.password_hash);
    }


    if (!isValidPassword) {
      throw new Error('Invalid email or password credentials');
    }

    // Update last_login
    await query('UPDATE fintech_user SET last_login = NOW() WHERE user_id = ?', [user.user_id]);

    const roleName = user.role_name;
    if (!roleName) throw new Error('Staff role required');

    const token = generateAccessToken({
      userId: user.user_id,
      tenantId: user.tenant_id || 1,
      email: user.email,
      role: roleName,
      userType: 'staff',
    });

    const refreshToken = generateRefreshToken({
      userId: user.user_id,
      tenantId: user.tenant_id || 1,
      email: user.email,
      role: roleName,
      userType: 'staff',
    });

    const { password_hash, mfa_secret, ...safeUser } = user;

    return {
      user: { ...safeUser, role: roleName, roles: [roleName] },
      token,
      refreshToken,
    };
  }

  /**
   * Customer Portal Login
   */
  async loginCustomer(email: string, plainPassword: string, tenantId = 1) {
    if (!getIsDatabaseConnected()) throw new Error('Database unavailable');

    const rows = await query<any[]>(
      `SELECT customer_id, tenant_id, customer_no, first_name, last_name, customer_type, status, email, kyc_status, password_hash FROM fintech_customer WHERE email = ? AND tenant_id = ? LIMIT 1`,
      [email, tenantId]
    );

    if (!rows || rows.length === 0) {
      throw new Error('Customer account not found');
    }

    const customer = rows[0] as Customer;

    let isValid = false;
    if (customer.password_hash) {
      isValid = await comparePassword(plainPassword, customer.password_hash);
    }


    if (!isValid || customer.status !== 'Active') {
      throw new Error('Invalid customer credentials');
    }

    const token = generateAccessToken({
      customerId: customer.customer_id,
      tenantId: customer.tenant_id,
      email: customer.email || '',
      role: 'customer',
      userType: 'customer',
    });

    const refreshToken = generateRefreshToken({
      customerId: customer.customer_id,
      tenantId: customer.tenant_id,
      email: customer.email || '',
      role: 'customer',
      userType: 'customer',
    });

    const { password_hash, mfa_secret, account_pin, ...safeCustomer } = customer;

    return {
      customer: safeCustomer,
      token,
      refreshToken,
    };
  }

  /**
   * Register a new Retail or Corporate Customer with default Account
   */
  async registerCustomer(data: {
    tenantId: number;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    mobile?: string;
    customerType?: 'Individual' | 'Corporate';
    panNumber?: string;
    aadhaarNumber?: string;
    branchId?: number;
  }) {
    const hashedPassword = await hashPassword(data.password);
    const customerNo = `CUST-${Date.now().toString().slice(-6)}`;
    const branchId = data.branchId || 1;

    if (!getIsDatabaseConnected()) throw new Error('Database unavailable');

    return await withTransaction(async (conn) => {
      // 1. Insert into fintech_customer
      const [custResult]: any = await conn.execute(
        `INSERT INTO fintech_customer
         (tenant_id, customer_no, customer_type, first_name, last_name, email, password_hash, mobile, pan_number, aadhaar_number, kyc_status, risk_rating, created_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Low', NOW())`,
        [
          data.tenantId,
          customerNo,
          data.customerType || 'Individual',
          data.firstName,
          data.lastName,
          data.email,
          hashedPassword,
          data.mobile || null,
          data.panNumber || null,
          data.aadhaarNumber || null,
        ]
      );

      const customerId = custResult.insertId;

      // 2. Create standard savings/current account
      const accountNo = `ACC-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      const [accResult]: any = await conn.execute(
        `INSERT INTO fintech_account
         (tenant_id, customer_id, branch_id, account_type_id, account_number, account_name, currency_code, available_balance, ledger_balance, account_status, account_category, opened_date, created_date)
         VALUES (?, ?, ?, 3, ?, ?, 'INR', 0.00, 0.00, 'Active', 'OPERATING', CURDATE(), NOW())`,
        [
          data.tenantId,
          customerId,
          branchId,
          accountNo,
          `${data.firstName} ${data.lastName} Account`,
        ]
      );

      // 3. Create default limit record
      await conn.execute(
        `INSERT INTO fintech_account_limit
         (account_id, daily_atm_limit, daily_pos_limit, daily_upi_limit, daily_transfer_limit, modified_date)
         VALUES (?, 25000.00, 50000.00, 25000.00, 100000.00, NOW())`,
        [accResult.insertId]
      );

      // 4. Create default digital wallet
      const walletNo = `WAL-${Date.now().toString().slice(-8)}`;
      await conn.execute(
        `INSERT INTO fintech_wallet
         (tenant_id, customer_id, wallet_number, wallet_type, balance, status, created_date)
         VALUES (?, ?, ?, 'Customer', 0.00, 'Active', NOW())`,
        [data.tenantId, customerId, walletNo]
      );

      return {
        customer_id: customerId,
        customer_no: customerNo,
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        account_number: accountNo,
      };
    });
  }

  /**
   * Token refresh rotation
   */
  async refreshAccessToken(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const newToken = generateAccessToken({
      userId: payload.userId,
      customerId: payload.customerId,
      tenantId: payload.tenantId,
      email: payload.email,
      role: payload.role,
      userType: payload.userType,
    });
    return { token: newToken };
  }
}

export const authService = new AuthService();
