import { query, getIsDatabaseConnected, withTransaction } from '../../config/database.js';
import { Account } from '../../types/entities.js';

export class AccountsService {
  async getAccounts(
    tenantId: number,
    options: {
      customerId?: number;
      accountCategory?: string;
      status?: string;
      search?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const page = options.page || 1;
    const limit = options.limit || 50;
    const offset = (page - 1) * limit;

    if (!getIsDatabaseConnected()) {
      let mockAccounts = [
        {
          account_id: 1,
          tenant_id: tenantId,
          customer_id: 1,
          branch_id: 1,
          account_type_id: 1,
          account_number: '100011002233',
          account_name: 'Apex Premium Savings',
          currency_code: 'INR',
          available_balance: 75000.00,
          current_balance: 75000.00,
          ledger_balance: 75000.00,
          status: 'Active',
          account_status: 'Active',
          account_category: 'Savings',
          customer_name: 'Aditya Sharma',
          branch_name: 'Apex Digital HQ',
        },
        {
          account_id: 2,
          tenant_id: tenantId,
          customer_id: 2,
          branch_id: 4,
          account_type_id: 1,
          account_number: 'ACC-002',
          account_name: 'EUR Nostro - Deutsche Bank FFM',
          currency_code: 'EUR',
          available_balance: 195200000.00,
          ledger_balance: 198500000.00,
          account_status: 'Active',
          account_category: 'NOSTRO',
          customer_name: 'Deutsche Bank',
          branch_name: 'Frankfurt Branch',
        },
        {
          account_id: 5,
          tenant_id: tenantId,
          customer_id: 5,
          branch_id: 1,
          account_type_id: 2,
          account_number: 'ACC-005',
          account_name: 'SGD Corporate Current',
          currency_code: 'SGD',
          available_balance: 82100000.00,
          ledger_balance: 88400000.00,
          account_status: 'Active',
          account_category: 'VOSTRO',
          customer_name: 'Temasek Holdings',
          branch_name: 'Singapore HQ',
        },
      ];

      if (options.customerId) {
        mockAccounts = mockAccounts.filter(a => a.customer_id === options.customerId);
      }

      return {
        accounts: mockAccounts,
        total: mockAccounts.length,
        page,
        limit,
      };
    }

    const conditions: string[] = ['a.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.customerId) {
      conditions.push('a.customer_id = ?');
      params.push(options.customerId);
    }

    if (options.accountCategory) {
      conditions.push('a.account_category = ?');
      params.push(options.accountCategory);
    }

    if (options.status) {
      conditions.push('a.account_status = ?');
      params.push(options.status);
    }

    if (options.search) {
      const s = `%${options.search}%`;
      conditions.push('(a.account_number LIKE ? OR a.account_name LIKE ? OR a.iban LIKE ?)');
      params.push(s, s, s);
    }

    const whereClause = conditions.join(' AND ');

    const countSql = `SELECT COUNT(*) as total FROM fintech_account a WHERE ${whereClause}`;
    const countRows: any = await query(countSql, params);
    const total = countRows[0]?.total || 0;

    const listSql = `
      SELECT a.*,
        CONCAT(c.first_name, ' ', COALESCE(c.last_name, '')) AS customer_name,
        c.customer_no,
        c.customer_type,
        b.branch_name,
        b.branch_code
      FROM fintech_account a
      LEFT JOIN fintech_customer c ON a.customer_id = c.customer_id
      LEFT JOIN fintech_branch b ON a.branch_id = b.branch_id
      WHERE ${whereClause}
      ORDER BY a.account_id DESC
      LIMIT ? OFFSET ?
    `;

    const accounts: any = await query(listSql, [...params, limit, offset]);

    return {
      accounts,
      total,
      page,
      limit,
    };
  }

  async getAccountById(tenantId: number, accountId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        account_id: accountId,
        tenant_id: tenantId,
        customer_id: 1,
        account_number: 'ACC-001',
        account_name: 'USD Operating Account',
        currency_code: 'USD',
        available_balance: 1000000.00,
        ledger_balance: 1000000.00,
        account_status: 'Active',
        account_category: 'OPERATING',
        limits: {
          daily_atm_limit: 25000.00,
          daily_pos_limit: 50000.00,
          daily_upi_limit: 25000.00,
          daily_transfer_limit: 100000.00,
        },
        nominees: [],
      };
    }

    const rows = await query<any[]>(
      `SELECT a.*,
        c.first_name, c.last_name, c.company_name, c.email, c.mobile, c.customer_no,
        b.branch_name, b.ifsc_code, b.city AS branch_city
       FROM fintech_account a
       LEFT JOIN fintech_customer c ON a.customer_id = c.customer_id
       LEFT JOIN fintech_branch b ON a.branch_id = b.branch_id
       WHERE a.account_id = ? AND a.tenant_id = ? LIMIT 1`,
      [accountId, tenantId]
    );

    if (!rows || rows.length === 0) {
      throw new Error(`Account #${accountId} not found in this tenant`);
    }

    const account = rows[0];

    const [limits, nominees, recentTxns] = await Promise.all([
      query<any[]>('SELECT * FROM fintech_account_limit WHERE account_id = ? LIMIT 1', [accountId]),
      query<any[]>('SELECT * FROM fintech_account_nominee WHERE account_id = ?', [accountId]),
      query<any[]>(
        'SELECT * FROM fintech_transaction WHERE account_id = ? ORDER BY transaction_date DESC LIMIT 10',
        [accountId]
      ),
    ]);

    return {
      ...account,
      limits: limits[0] || null,
      nominees,
      recentTransactions: recentTxns,
    };
  }

  async createAccount(
    tenantId: number,
    data: {
      customerId: number;
      branchId?: number;
      accountTypeId?: number;
      accountName?: string;
      currencyCode?: string;
      accountCategory?: 'NOSTRO' | 'VOSTRO' | 'OPERATING' | 'RESERVE';
      initialDeposit?: number;
    }
  ) {
    const branchId = data.branchId || 1;
    const accountTypeId = data.accountTypeId || 3;
    const currency = data.currencyCode || 'INR';
    const category = data.accountCategory || 'OPERATING';
    const initialDeposit = data.initialDeposit || 0.00;
    const accountNo = `ACC-${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    if (!getIsDatabaseConnected()) {
      return {
        account_id: 100,
        tenant_id: tenantId,
        customer_id: data.customerId,
        account_number: accountNo,
        available_balance: initialDeposit,
        ledger_balance: initialDeposit,
        account_status: 'Active',
      };
    }

    return await withTransaction(async (conn) => {
      const [result]: any = await conn.execute(
        `INSERT INTO fintech_account
         (tenant_id, customer_id, branch_id, account_type_id, account_number, account_name, currency_code, available_balance, ledger_balance, account_status, account_category, opened_date, created_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', ?, CURDATE(), NOW())`,
        [
          tenantId,
          data.customerId,
          branchId,
          accountTypeId,
          accountNo,
          data.accountName || `Corporate Operating Account`,
          currency,
          initialDeposit,
          initialDeposit,
          category,
        ]
      );

      const accountId = result.insertId;

      // Set default limits
      await conn.execute(
        `INSERT INTO fintech_account_limit
         (account_id, daily_atm_limit, daily_pos_limit, daily_upi_limit, daily_transfer_limit, modified_date)
         VALUES (?, 50000.00, 100000.00, 50000.00, 500000.00, NOW())`,
        [accountId]
      );

      // Record initial transaction if deposit > 0
      if (initialDeposit > 0) {
        await conn.execute(
          `INSERT INTO fintech_transaction
           (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, currency, created_date)
           VALUES (?, ?, ?, 'Credit', 'Branch', ?, ?, 'Initial Account Opening Deposit', NOW(), 'Success', ?, NOW())`,
          [
            tenantId,
            accountId,
            `TXN-INIT-${Date.now().toString().slice(-6)}`,
            initialDeposit,
            initialDeposit,
            currency,
          ]
        );
      }

      return {
        account_id: accountId,
        account_number: accountNo,
        available_balance: initialDeposit,
        ledger_balance: initialDeposit,
        status: 'Active',
      };
    });
  }

  async updateAccountStatus(
    tenantId: number,
    accountId: number,
    status: 'Active' | 'Frozen' | 'Closed'
  ) {
    if (!getIsDatabaseConnected()) {
      return { account_id: accountId, account_status: status };
    }

    await query(
      `UPDATE fintech_account
       SET account_status = ?,
           closed_date = IF(? = 'Closed', CURDATE(), closed_date)
       WHERE account_id = ? AND tenant_id = ?`,
      [status, status, accountId, tenantId]
    );

    return this.getAccountById(tenantId, accountId);
  }

  async updateLimits(
    accountId: number,
    limits: {
      daily_atm_limit?: number;
      daily_pos_limit?: number;
      daily_upi_limit?: number;
      daily_transfer_limit?: number;
    }
  ) {
    if (!getIsDatabaseConnected()) {
      return { account_id: accountId, ...limits };
    }

    const existing: any[] = await query(
      'SELECT limit_id FROM fintech_account_limit WHERE account_id = ? LIMIT 1',
      [accountId]
    );

    if (existing.length > 0) {
      await query(
        `UPDATE fintech_account_limit
         SET daily_atm_limit = COALESCE(?, daily_atm_limit),
             daily_pos_limit = COALESCE(?, daily_pos_limit),
             daily_upi_limit = COALESCE(?, daily_upi_limit),
             daily_transfer_limit = COALESCE(?, daily_transfer_limit),
             modified_date = NOW()
         WHERE account_id = ?`,
        [
          limits.daily_atm_limit ?? null,
          limits.daily_pos_limit ?? null,
          limits.daily_upi_limit ?? null,
          limits.daily_transfer_limit ?? null,
          accountId,
        ]
      );
    } else {
      await query(
        `INSERT INTO fintech_account_limit
         (account_id, daily_atm_limit, daily_pos_limit, daily_upi_limit, daily_transfer_limit, modified_date)
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [
          accountId,
          limits.daily_atm_limit || 20000,
          limits.daily_pos_limit || 50000,
          limits.daily_upi_limit || 25000,
          limits.daily_transfer_limit || 100000,
        ]
      );
    }

    const updated = await query<any[]>(
      'SELECT * FROM fintech_account_limit WHERE account_id = ? LIMIT 1',
      [accountId]
    );

    return updated[0];
  }
}

export const accountsService = new AccountsService();
