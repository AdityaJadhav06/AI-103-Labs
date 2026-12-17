import { query, getIsDatabaseConnected } from '../../config/database.js';
import { generateAccountStatementPDF } from '../../utils/pdfGenerator.js';
import { exportTransactionsExcel } from '../../utils/excelExporter.js';
import { Transaction, Account, Customer, Tenant } from '../../types/entities.js';

export class ReportsService {
  async getDashboardMetrics(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        totalCustomers: 24,
        totalAccounts: 18,
        totalDeposits: 483920000.00,
        totalLoans: 12,
        totalDisbursed: 105000000.00,
        totalOutstanding: 105000000.00,
        todayTransactionsCount: 142,
        todayTransactionsVolume: 12450000.00,
        recentTransactions: [
          {
            transaction_id: 1,
            account_id: 1,
            account_number: '100011002233',
            reference_number: 'TXN-948291',
            transaction_type: 'Credit',
            channel: 'NEFT',
            amount: 50000.00,
            balance_after: 75000.00,
            currency: 'INR',
            narration: 'Salary Credit - Acme Corp',
            transaction_status: 'Success',
            transaction_date: new Date().toISOString(),
          },
          {
            transaction_id: 2,
            account_id: 1,
            account_number: '100011002233',
            reference_number: 'TXN-948292',
            transaction_type: 'Debit',
            channel: 'UPI',
            amount: 1200.00,
            balance_after: 73800.00,
            currency: 'INR',
            narration: 'Merchant Payment - Swiggy',
            transaction_status: 'Success',
            transaction_date: new Date().toISOString(),
          },
        ],
      };
    }

    // 1. Total Customers
    const [custRow]: any = await query(
      `SELECT COUNT(*) as total_customers FROM fintech_customer WHERE tenant_id = ?`,
      [tenantId]
    );

    // 2. Accounts & Balances
    const [accRow]: any = await query(
      `SELECT COUNT(*) as total_accounts, COALESCE(SUM(ledger_balance), 0) as total_deposits
       FROM fintech_account WHERE tenant_id = ? AND account_status = 'Active'`,
      [tenantId]
    );

    // 3. Total Loans Disbursed
    const [loanRow]: any = await query(
      `SELECT COUNT(*) as total_loans, COALESCE(SUM(disbursed_amount), 0) as total_disbursed,
              COALESCE(SUM(outstanding_amount), 0) as total_outstanding
       FROM fintech_loan WHERE tenant_id = ? AND loan_status = 'Active'`,
      [tenantId]
    );

    // 4. Today's Transaction Metrics
    const [todayRow]: any = await query(
      `SELECT COUNT(*) as count, COALESCE(SUM(amount), 0) as volume
       FROM fintech_transaction
       WHERE tenant_id = ? AND DATE(transaction_date) = CURDATE()`,
      [tenantId]
    );

    // 5. Recent 10 Transactions
    const recentTxns: any = await query(
      `SELECT t.*, a.account_number
       FROM fintech_transaction t
       JOIN fintech_account a ON t.account_id = a.account_id
       WHERE t.tenant_id = ?
       ORDER BY t.transaction_date DESC, t.transaction_id DESC
       LIMIT 10`,
      [tenantId]
    );

    return {
      totalCustomers: Number(custRow?.total_customers || 0),
      totalAccounts: Number(accRow?.total_accounts || 0),
      totalDeposits: Number(accRow?.total_deposits || 0),
      totalLoans: Number(loanRow?.total_loans || 0),
      totalDisbursed: Number(loanRow?.total_disbursed || 0),
      totalOutstanding: Number(loanRow?.total_outstanding || 0),
      todayTransactionsCount: Number(todayRow?.count || 0),
      todayTransactionsVolume: Number(todayRow?.volume || 0),
      recentTransactions: recentTxns,
    };
  }

  async getMonthlyVolume(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        { month: '2026-04', count: 120, credit_volume: 45000000, debit_volume: 38000000 },
        { month: '2026-05', count: 145, credit_volume: 52000000, debit_volume: 41000000 },
        { month: '2026-06', count: 180, credit_volume: 68000000, debit_volume: 55000000 },
      ];
    }
    const rows: any = await query(
      `SELECT DATE_FORMAT(transaction_date, '%Y-%m') as month,
              COUNT(*) as count,
              COALESCE(SUM(CASE WHEN transaction_type = 'Credit' THEN amount ELSE 0 END), 0) as credit_volume,
              COALESCE(SUM(CASE WHEN transaction_type = 'Debit' THEN amount ELSE 0 END), 0) as debit_volume
       FROM fintech_transaction
       WHERE tenant_id = ?
       GROUP BY DATE_FORMAT(transaction_date, '%Y-%m')
       ORDER BY month DESC
       LIMIT 6`,
      [tenantId]
    );

    return rows.reverse();
  }

  async generateStatementPdf(tenantId: number, accountId: number, startDate?: string, endDate?: string, customerId?: number): Promise<Buffer> {
    const sDate = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const eDate = endDate || new Date().toISOString().split('T')[0];

    // Fetch tenant
    const tenants: any = await query<Tenant[]>(`SELECT * FROM fintech_tenant WHERE tenant_id = ?`, [tenantId]);
    const tenant = tenants[0] || { tenant_name: 'GlobalBank' };

    // Fetch account & customer
    const accounts: any = await query(
      `SELECT a.*, c.first_name, c.last_name, c.email, c.customer_no, c.mobile
       FROM fintech_account a
       JOIN fintech_customer c ON a.customer_id = c.customer_id AND c.tenant_id = a.tenant_id
       WHERE a.account_id = ? AND a.tenant_id = ? AND (? IS NULL OR a.customer_id = ?)`,
      [accountId, tenantId, customerId ?? null, customerId ?? null]
    );
    if (!accounts.length) throw new Error('Account not found');
    const acc = accounts[0];

    // Fetch transactions
    const txns = await query<Transaction[]>(
      `SELECT * FROM fintech_transaction
       WHERE account_id = ? AND tenant_id = ?
         AND DATE(transaction_date) >= ? AND DATE(transaction_date) <= ?
       ORDER BY transaction_date ASC, transaction_id ASC`,
      [accountId, tenantId, sDate, eDate]
    );

    let totalCredit = 0;
    let totalDebit = 0;
    for (const t of txns) {
      if (t.transaction_type === 'Credit') totalCredit += Number(t.amount);
      if (t.transaction_type === 'Debit') totalDebit += Number(t.amount);
    }

    const currentBal = Number(acc.ledger_balance);
    const openingBal = currentBal - totalCredit + totalDebit;

    return generateAccountStatementPDF({
      tenant,
      customer: acc,
      account: acc,
      startDate: sDate,
      endDate: eDate,
      transactions: txns,
      openingBalance: openingBal,
      closingBalance: currentBal,
      totalCredit,
      totalDebit,
    });
  }

  async generateTransactionsExcel(tenantId: number, accountId?: number, startDate?: string, endDate?: string): Promise<Buffer> {
    const params: any[] = [tenantId];
    let sql = `SELECT * FROM fintech_transaction WHERE tenant_id = ?`;

    if (accountId) {
      sql += ` AND account_id = ?`;
      params.push(accountId);
    }
    if (startDate) {
      sql += ` AND DATE(transaction_date) >= ?`;
      params.push(startDate);
    }
    if (endDate) {
      sql += ` AND DATE(transaction_date) <= ?`;
      params.push(endDate);
    }

    sql += ` ORDER BY transaction_date DESC LIMIT 1000`;

    const txns = await query<Transaction[]>(sql, params);
    return exportTransactionsExcel(txns);
  }
}
