import { query, getIsDatabaseConnected, withTransaction } from '../../config/database.js';
import { generateReferenceNumber } from '../../utils/crypto.js';
import { Transaction } from '../../types/entities.js';

export interface TransferRequest {
  tenantId: number;
  fromAccountId: number;
  toAccountId?: number;
  beneficiaryId?: number;
  toAccountNumber?: string;
  toIfsc?: string;
  recipientName?: string;
  transferMode: 'Internal' | 'IMPS' | 'NEFT' | 'RTGS' | 'UPI';
  amount: number;
  narration?: string;
  currency?: string;
}

export class TransactionsService {
  async getTransactions(
    tenantId: number,
    options: {
      accountId?: number;
      customerId?: number;
      type?: 'Credit' | 'Debit';
      channel?: string;
      status?: string;
      startDate?: string;
      endDate?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const page = options.page || 1;
    const limit = options.limit || 50;
    const offset = (page - 1) * limit;

    if (!getIsDatabaseConnected()) {
      const mockTxns = [
        {
          transaction_id: 1,
          tenant_id: tenantId,
          account_id: 1,
          reference_number: 'TXN-948291',
          transaction_type: 'Credit',
          channel: 'NEFT',
          amount: 50000.00,
          balance_after: 75000.00,
          narration: 'Salary Credit - TechCorp Solutions',
          transaction_date: '2026-09-18 10:30:00',
          transaction_status: 'Success',
          sender_name: 'TechCorp Solutions Pvt Ltd',
          receiver_name: 'Aditya Sharma',
          currency: 'INR',
          route: 'HDFC → ApexBank',
        },
        {
          transaction_id: 2,
          tenant_id: tenantId,
          account_id: 1,
          reference_number: 'TXN-948292',
          transaction_type: 'Debit',
          channel: 'UPI',
          amount: 1250.00,
          balance_after: 73750.00,
          narration: 'UPI/Swiggy Delivery/98231@okaxis',
          transaction_date: '2026-09-18 13:15:20',
          transaction_status: 'Success',
          sender_name: 'Aditya Sharma',
          receiver_name: 'Swiggy Merchant',
          currency: 'INR',
          route: 'ApexBank → Axis',
        },
        {
          transaction_id: 3,
          tenant_id: tenantId,
          account_id: 1,
          reference_number: 'TXN-948293',
          transaction_type: 'Debit',
          channel: 'IMPS',
          amount: 4500.00,
          balance_after: 69250.00,
          narration: 'IMPS Fund Transfer to Utility Provider',
          transaction_date: '2026-09-17 17:45:00',
          transaction_status: 'Success',
          sender_name: 'Aditya Sharma',
          receiver_name: 'Tata Power BES',
          currency: 'INR',
          route: 'ApexBank → ICICI',
        },
        {
          transaction_id: 4,
          tenant_id: tenantId,
          account_id: 1,
          reference_number: 'TXN-948294',
          transaction_type: 'Credit',
          channel: 'UPI',
          amount: 5750.00,
          balance_after: 75000.00,
          narration: 'UPI Received from Rahul K/9811122334@paytm',
          transaction_date: '2026-09-17 19:20:00',
          transaction_status: 'Success',
          sender_name: 'Rahul Kapoor',
          receiver_name: 'Aditya Sharma',
          currency: 'INR',
          route: 'Paytm → ApexBank',
        },
      ];

      return {
        transactions: mockTxns,
        total: mockTxns.length,
        page,
        limit,
      };
    }

    const conditions: string[] = ['t.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.accountId) {
      conditions.push('t.account_id = ?');
      params.push(options.accountId);
    }

    if (options.customerId) {
      conditions.push('a.customer_id = ?');
      params.push(options.customerId);
    }

    if (options.type) {
      conditions.push('t.transaction_type = ?');
      params.push(options.type);
    }

    if (options.channel) {
      conditions.push('t.channel = ?');
      params.push(options.channel);
    }

    if (options.status) {
      conditions.push('t.transaction_status = ?');
      params.push(options.status);
    }

    if (options.startDate) {
      conditions.push('t.transaction_date >= ?');
      params.push(options.startDate);
    }

    if (options.endDate) {
      conditions.push('t.transaction_date <= ?');
      params.push(options.endDate);
    }

    const whereClause = conditions.join(' AND ');

    const countSql = `
      SELECT COUNT(*) as total
      FROM fintech_transaction t
      LEFT JOIN fintech_account a ON t.account_id = a.account_id
      WHERE ${whereClause}
    `;
    const countRows: any = await query(countSql, params);
    const total = countRows[0]?.total || 0;

    const listSql = `
      SELECT t.*,
             a.account_number,
             a.account_name,
             c.first_name,
             c.last_name
      FROM fintech_transaction t
      LEFT JOIN fintech_account a ON t.account_id = a.account_id
      LEFT JOIN fintech_customer c ON a.customer_id = c.customer_id
      WHERE ${whereClause}
      ORDER BY t.transaction_date DESC, t.transaction_id DESC
      LIMIT ? OFFSET ?
    `;

    const transactions: any = await query(listSql, [...params, limit, offset]);

    return {
      transactions,
      total,
      page,
      limit,
    };
  }

  /**
   * Cash / Direct Deposit Operation
   */
  async deposit(data: {
    tenantId: number;
    accountId: number;
    amount: number;
    channel?: 'Branch' | 'ATM' | 'Internet';
    narration?: string;
    senderName?: string;
  }) {
    if (data.amount <= 0) throw new Error('Deposit amount must be strictly positive');

    const ref = generateReferenceNumber('DEP');
    const channel = data.channel || 'Branch';

    if (!getIsDatabaseConnected()) {
      return {
        reference_number: ref,
        account_id: data.accountId,
        transaction_type: 'Credit',
        amount: data.amount,
        balance_after: 1000000 + data.amount,
        status: 'Success',
      };
    }

    return await withTransaction(async (conn) => {
      // 1. Lock account row FOR UPDATE
      const [accRows]: any = await conn.execute(
        'SELECT * FROM fintech_account WHERE account_id = ? AND tenant_id = ? FOR UPDATE',
        [data.accountId, data.tenantId]
      );

      if (!accRows || accRows.length === 0) {
        throw new Error(`Account #${data.accountId} not found in this tenant`);
      }

      const account = accRows[0];
      if (account.account_status !== 'Active') {
        throw new Error(`Cannot deposit to an account that is ${account.account_status}`);
      }

      const newAvailable = Number(account.available_balance) + Number(data.amount);
      const newLedger = Number(account.ledger_balance) + Number(data.amount);

      // 2. Update account balances
      await conn.execute(
        'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
        [newAvailable, newLedger, data.accountId]
      );

      // 3. Create transaction record
      const [txnResult]: any = await conn.execute(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, sender_name, receiver_name, currency, created_date)
         VALUES (?, ?, ?, 'Credit', ?, ?, ?, ?, NOW(), 'Success', ?, ?, ?, NOW())`,
        [
          data.tenantId,
          data.accountId,
          ref,
          channel,
          data.amount,
          newAvailable,
          data.narration || 'Cash Deposit',
          data.senderName || 'Cashier Counter',
          account.account_name,
          account.currency_code,
        ]
      );

      return {
        transaction_id: txnResult.insertId,
        reference_number: ref,
        account_id: data.accountId,
        transaction_type: 'Credit',
        amount: data.amount,
        balance_after: newAvailable,
        status: 'Success',
      };
    });
  }

  /**
   * Cash / Counter Withdrawal Operation
   */
  async withdraw(data: {
    tenantId: number;
    accountId: number;
    amount: number;
    channel?: 'Branch' | 'ATM';
    narration?: string;
  }) {
    if (data.amount <= 0) throw new Error('Withdrawal amount must be strictly positive');

    const ref = generateReferenceNumber('WDL');
    const channel = data.channel || 'Branch';

    if (!getIsDatabaseConnected()) {
      return {
        reference_number: ref,
        account_id: data.accountId,
        transaction_type: 'Debit',
        amount: data.amount,
        balance_after: 500000 - data.amount,
        status: 'Success',
      };
    }

    return await withTransaction(async (conn) => {
      const [accRows]: any = await conn.execute(
        'SELECT * FROM fintech_account WHERE account_id = ? AND tenant_id = ? FOR UPDATE',
        [data.accountId, data.tenantId]
      );

      if (!accRows || accRows.length === 0) {
        throw new Error(`Account #${data.accountId} not found in this tenant`);
      }

      const account = accRows[0];
      if (account.account_status !== 'Active') {
        throw new Error(`Cannot withdraw from an account that is ${account.account_status}`);
      }

      const currentBalance = Number(account.available_balance);
      if (currentBalance < Number(data.amount)) {
        throw new Error(`Insufficient funds. Available: ${account.currency_code} ${currentBalance.toFixed(2)}, Requested: ${data.amount}`);
      }

      const newAvailable = currentBalance - Number(data.amount);
      const newLedger = Number(account.ledger_balance) - Number(data.amount);

      await conn.execute(
        'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
        [newAvailable, newLedger, data.accountId]
      );

      const [txnResult]: any = await conn.execute(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, receiver_name, currency, created_date)
         VALUES (?, ?, ?, 'Debit', ?, ?, ?, ?, NOW(), 'Success', ?, ?, NOW())`,
        [
          data.tenantId,
          data.accountId,
          ref,
          channel,
          data.amount,
          newAvailable,
          data.narration || 'Cash Withdrawal',
          account.account_name,
          account.currency_code,
        ]
      );

      return {
        transaction_id: txnResult.insertId,
        reference_number: ref,
        account_id: data.accountId,
        transaction_type: 'Debit',
        amount: data.amount,
        balance_after: newAvailable,
        status: 'Success',
      };
    });
  }

  /**
   * Multi-Rail Interbank / Internal Fund Transfer Engine
   */
  async transfer(data: TransferRequest) {
    if (data.amount <= 0) throw new Error('Transfer amount must be strictly positive');

    const ref = generateReferenceNumber('TRF');

    if (!getIsDatabaseConnected()) {
      return {
        transfer_id: 1,
        reference_number: ref,
        status: 'Success',
        transfer_mode: data.transferMode,
        amount: data.amount,
        balance_after: 850000.00,
      };
    }

    return await withTransaction(async (conn) => {
      // 1. Lock Sender Account FOR UPDATE
      const [fromRows]: any = await conn.execute(
        'SELECT * FROM fintech_account WHERE account_id = ? AND tenant_id = ? FOR UPDATE',
        [data.fromAccountId, data.tenantId]
      );

      if (!fromRows || fromRows.length === 0) {
        throw new Error('Source account not found in this bank');
      }

      const fromAccount = fromRows[0];
      if (fromAccount.account_status !== 'Active') {
        throw new Error(`Source account is ${fromAccount.account_status}. Transfers are forbidden.`);
      }

      // Check daily velocity limit
      const [limitRows]: any = await conn.execute(
        'SELECT * FROM fintech_account_limit WHERE account_id = ? LIMIT 1',
        [data.fromAccountId]
      );
      if (limitRows.length > 0) {
        const limit = limitRows[0];
        const maxLimit =
          data.transferMode === 'UPI'
            ? Number(limit.daily_upi_limit || 100000)
            : Number(limit.daily_transfer_limit || 500000);
        if (Number(data.amount) > maxLimit) {
          throw new Error(`Amount exceeds daily ${data.transferMode} limit of ${maxLimit.toLocaleString()}`);
        }
      }

      const fromBalance = Number(fromAccount.available_balance);
      if (fromBalance < Number(data.amount)) {
        throw new Error(`Insufficient balance in account ${fromAccount.account_number}. Current: ${fromBalance.toFixed(2)}`);
      }

      const newFromBalance = fromBalance - Number(data.amount);
      const newFromLedger = Number(fromAccount.ledger_balance) - Number(data.amount);

      // Debit source account
      await conn.execute(
        'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
        [newFromBalance, newFromLedger, data.fromAccountId]
      );

      // 2. Resolve Destination: Either Internal or External Rail
      let toAccount: any = null;
      let recipientTitle = data.recipientName || 'External Beneficiary';

      if (data.toAccountId) {
        const [toRows]: any = await conn.execute(
          'SELECT * FROM fintech_account WHERE account_id = ? FOR UPDATE',
          [data.toAccountId]
        );
        if (toRows.length > 0) {
          toAccount = toRows[0];
          recipientTitle = toAccount.account_name || toAccount.account_number;
        }
      } else if (data.toAccountNumber) {
        const [toRows]: any = await conn.execute(
          'SELECT * FROM fintech_account WHERE account_number = ? FOR UPDATE',
          [data.toAccountNumber]
        );
        if (toRows.length > 0) {
          toAccount = toRows[0];
          recipientTitle = toAccount.account_name || toAccount.account_number;
        }
      }

      // 3. Record Debit Transaction leg on Source
      const [debitTxn]: any = await conn.execute(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, sender_name, receiver_name, currency, route, created_date)
         VALUES (?, ?, ?, 'Debit', ?, ?, ?, ?, NOW(), 'Success', ?, ?, ?, ?, NOW())`,
        [
          data.tenantId,
          data.fromAccountId,
          ref,
          data.transferMode,
          data.amount,
          newFromBalance,
          data.narration || `${data.transferMode} Transfer to ${recipientTitle}`,
          fromAccount.account_name,
          recipientTitle,
          fromAccount.currency_code,
          `${fromAccount.account_number} → ${data.toAccountNumber || 'Beneficiary'}`,
        ]
      );

      // 4. If destination account is within the system, credit it immediately (Internal settlement)
      if (toAccount) {
        const newToBalance = Number(toAccount.available_balance) + Number(data.amount);
        const newToLedger = Number(toAccount.ledger_balance) + Number(data.amount);

        await conn.execute(
          'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
          [newToBalance, newToLedger, toAccount.account_id]
        );

        await conn.execute(
          `INSERT INTO fintech_transaction
           (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, sender_name, receiver_name, currency, route, created_date)
           VALUES (?, ?, ?, 'Credit', ?, ?, ?, ?, NOW(), 'Success', ?, ?, ?, ?, NOW())`,
          [
            toAccount.tenant_id,
            toAccount.account_id,
            ref,
            data.transferMode,
            data.amount,
            newToBalance,
            data.narration || `${data.transferMode} Transfer from ${fromAccount.account_name}`,
            fromAccount.account_name,
            toAccount.account_name,
            toAccount.currency_code,
            `${fromAccount.account_number} → ${toAccount.account_number}`,
          ]
        );
      }

      // 5. Record order in fintech_fund_transfer
      const [transferRow]: any = await conn.execute(
        `INSERT INTO fintech_fund_transfer
         (tenant_id, from_account, beneficiary_id, transfer_mode, amount, remarks, status, transfer_date, created_date)
         VALUES (?, ?, ?, ?, ?, ?, 'Success', NOW(), NOW())`,
        [
          data.tenantId,
          data.fromAccountId,
          data.beneficiaryId || null,
          data.transferMode,
          data.amount,
          data.narration || 'Online Money Transfer',
        ]
      );

      // 6. Record in payment order for compliance clearing
      await conn.execute(
        `INSERT INTO fintech_payment_order
         (tenant_id, customer_id, account_id, payment_reference, payment_channel, payment_type, amount, currency, payment_status, sender_name, receiver_name, compliance_status, rail_type, created_date)
         VALUES (?, ?, ?, ?, ?, 'P2P', ?, ?, 'Success', ?, ?, 'clear', ?, NOW())`,
        [
          data.tenantId,
          fromAccount.customer_id,
          data.fromAccountId,
          ref,
          data.transferMode,
          data.amount,
          fromAccount.currency_code,
          fromAccount.account_name,
          recipientTitle,
          data.transferMode === 'RTGS' ? 'SWIFT MT103' : data.transferMode,
        ]
      );

      return {
        transfer_id: transferRow.insertId,
        reference_number: ref,
        status: 'Success',
        amount: data.amount,
        balance_after: newFromBalance,
        recipient: recipientTitle,
        transfer_mode: data.transferMode,
      };
    });
  }
}

export const transactionsService = new TransactionsService();
