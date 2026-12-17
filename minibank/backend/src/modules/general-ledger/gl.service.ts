import { query, withTransaction, getIsDatabaseConnected } from '../../config/database.js';

export interface JournalEntryLine {
  glAccountId: number;
  costCenterId?: number;
  debitAmount: number;
  creditAmount: number;
  description?: string;
  referenceModule?: string;
  referenceId?: number;
}

export interface CreateJournalInput {
  journalType: 'Manual' | 'Payment' | 'Receipt' | 'Adjustment' | 'Accrual' | 'Depreciation' | 'Closing';
  transactionDate: string;
  narration: string;
  entries: JournalEntryLine[];
}

export class GeneralLedgerService {
  async getChartOfAccounts(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        { gl_account_id: 1, account_code: '1010', account_name: 'Cash & Vault Assets', normal_balance: 'Debit', account_type_name: 'Cash Equivalents', account_category: 'Asset' },
        { gl_account_id: 2, account_code: '1020', account_name: 'Reserve Bank Balances', normal_balance: 'Debit', account_type_name: 'Central Bank Reserves', account_category: 'Asset' },
        { gl_account_id: 3, account_code: '2010', account_name: 'Customer Demand Deposits', normal_balance: 'Credit', account_type_name: 'Deposit Liabilities', account_category: 'Liability' },
        { gl_account_id: 4, account_code: '4010', account_name: 'Interest & Financing Revenue', normal_balance: 'Credit', account_type_name: 'Operating Income', account_category: 'Income' },
        { gl_account_id: 5, account_code: '5010', account_name: 'Operating Expenses', normal_balance: 'Debit', account_type_name: 'Overhead Expense', account_category: 'Expense' },
      ];
    }

    return query(
      `SELECT ga.*, gt.account_type_name, gt.account_category
       FROM fintech_gl_account ga
       JOIN fintech_gl_account_type gt ON ga.account_type_id = gt.account_type_id
       WHERE ga.tenant_id = ? OR ga.tenant_id IS NULL
       ORDER BY ga.account_code ASC`,
      [tenantId]
    );
  }

  async getJournals(tenantId: number, limit = 50, offset = 0) {
    if (!getIsDatabaseConnected()) {
      return [];
    }
    const journals: any = await query(
      `SELECT j.*, u.full_name as creator_name
       FROM fintech_journal j
       LEFT JOIN fintech_user u ON j.created_by = u.user_id
       WHERE j.tenant_id = ?
       ORDER BY j.transaction_date DESC, j.journal_id DESC
       LIMIT ? OFFSET ?`,
      [tenantId, limit, offset]
    );

    if (!journals.length) return [];

    const journalIds = journals.map((j: any) => j.journal_id);
    const entries: any = await query(
      `SELECT je.*, ga.account_code, ga.account_name, cc.cost_center_name
       FROM fintech_journal_entry je
       JOIN fintech_gl_account ga ON je.gl_account_id = ga.gl_account_id
       LEFT JOIN fintech_cost_center cc ON je.cost_center_id = cc.cost_center_id
       WHERE je.journal_id IN (${journalIds.map(() => '?').join(',')})`,
      journalIds
    );

    const entryMap: { [key: number]: any[] } = {};
    for (const e of entries) {
      if (!entryMap[e.journal_id]) entryMap[e.journal_id] = [];
      entryMap[e.journal_id].push(e);
    }

    return journals.map((j: any) => ({
      ...j,
      entries: entryMap[j.journal_id] || [],
    }));
  }

  async createJournal(tenantId: number, userId: number, input: CreateJournalInput) {
    if (!input.entries || input.entries.length < 2) {
      throw new Error('A double-entry journal requires at least two lines');
    }

    // Double-entry validation: Total Debits must equal Total Credits
    let totalDebit = 0;
    let totalCredit = 0;

    for (const line of input.entries) {
      const d = Number(line.debitAmount || 0);
      const c = Number(line.creditAmount || 0);
      if (d < 0 || c < 0) throw new Error('Debit and Credit amounts cannot be negative');
      if (d === 0 && c === 0) throw new Error('Every journal line must have either a debit or credit amount');
      totalDebit += d;
      totalCredit += c;
    }

    // Check balancing to 2 decimal places
    if (Math.abs(totalDebit - totalCredit) > 0.009) {
      throw new Error(`Double-entry imbalance: Total Debits (${totalDebit.toFixed(2)}) != Total Credits (${totalCredit.toFixed(2)})`);
    }

    return withTransaction(async (conn) => {
      const journalNumber = `JRN${tenantId}${Date.now().toString().slice(-8)}`;

      const [jResult]: any = await conn.query(
        `INSERT INTO fintech_journal
         (tenant_id, journal_number, journal_type, transaction_date, narration, created_by, approved_by, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Posted')`,
        [
          tenantId,
          journalNumber,
          input.journalType || 'Manual',
          input.transactionDate || new Date().toISOString().split('T')[0],
          input.narration,
          userId,
          userId,
        ]
      );

      const journalId = jResult.insertId;

      for (const line of input.entries) {
        await conn.query(
          `INSERT INTO fintech_journal_entry
           (journal_id, gl_account_id, cost_center_id, description, debit_amount, credit_amount, reference_module, reference_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            journalId,
            line.glAccountId,
            line.costCenterId || null,
            line.description || input.narration,
            line.debitAmount || 0,
            line.creditAmount || 0,
            line.referenceModule || 'GL',
            line.referenceId || null,
          ]
        );
      }

      return {
        journalId,
        journalNumber,
        totalAmount: totalDebit,
        linesCount: input.entries.length,
        status: 'Posted',
      };
    });
  }

  async getTrialBalance(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        accounts: [
          { glAccountId: 1, accountCode: '1010', accountName: 'Cash & Vault Assets', category: 'Asset', accountType: 'Cash Equivalents', normalBalance: 'Debit', totalDebit: 54000000, totalCredit: 4000000, netBalance: 50000000 },
          { glAccountId: 2, accountCode: '1020', accountName: 'Reserve Bank Balances', category: 'Asset', accountType: 'Central Bank Reserves', normalBalance: 'Debit', totalDebit: 120000000, totalCredit: 20000000, netBalance: 100000000 },
          { glAccountId: 3, accountCode: '2010', accountName: 'Customer Demand Deposits', category: 'Liability', accountType: 'Deposit Liabilities', normalBalance: 'Credit', totalDebit: 15000000, totalCredit: 165000000, netBalance: 150000000 },
        ],
        grandTotalDebit: 174000000,
        grandTotalCredit: 174000000,
        isBalanced: true,
        asOfDate: new Date().toISOString(),
      };
    }

    const rows: any = await query(
      `SELECT ga.gl_account_id, ga.account_code, ga.account_name, ga.normal_balance,
              gt.account_type_name, gt.account_category,
              COALESCE(SUM(je.debit_amount), 0) as total_debit,
              COALESCE(SUM(je.credit_amount), 0) as total_credit
       FROM fintech_gl_account ga
       JOIN fintech_gl_account_type gt ON ga.account_type_id = gt.account_type_id
       LEFT JOIN fintech_journal_entry je ON ga.gl_account_id = je.gl_account_id
       LEFT JOIN fintech_journal j ON je.journal_id = j.journal_id AND (j.tenant_id = ? OR j.tenant_id IS NULL)
       WHERE ga.tenant_id = ? OR ga.tenant_id IS NULL
       GROUP BY ga.gl_account_id, ga.account_code, ga.account_name, ga.normal_balance, gt.account_type_name, gt.account_category
       ORDER BY ga.account_code ASC`,
      [tenantId, tenantId]
    );

    let grandDebit = 0;
    let grandCredit = 0;

    const accounts = rows.map((r: any) => {
      const debit = Number(r.total_debit);
      const credit = Number(r.total_credit);
      grandDebit += debit;
      grandCredit += credit;

      let netBalance = 0;
      if (r.normal_balance === 'Debit') {
        netBalance = debit - credit;
      } else {
        netBalance = credit - debit;
      }

      return {
        glAccountId: r.gl_account_id,
        accountCode: r.account_code,
        accountName: r.account_name,
        category: r.account_category,
        accountType: r.account_type_name,
        normalBalance: r.normal_balance,
        totalDebit: debit,
        totalCredit: credit,
        netBalance,
      };
    });

    return {
      accounts,
      grandTotalDebit: Math.round(grandDebit * 100) / 100,
      grandTotalCredit: Math.round(grandCredit * 100) / 100,
      isBalanced: Math.abs(grandDebit - grandCredit) < 0.01,
      asOfDate: new Date().toISOString(),
    };
  }
}
