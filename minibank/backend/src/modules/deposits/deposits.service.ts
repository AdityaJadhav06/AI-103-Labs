import { query, withTransaction, getIsDatabaseConnected } from '../../config/database.js';
import { generateReferenceNumber } from '../../utils/crypto.js';

export interface DepositProduct {
  deposit_product_id: number;
  tenant_id: number;
  product_code: string;
  product_name: string;
  deposit_type: 'Fixed' | 'Recurring';
  currency_code: string;
  minimum_amount: number;
  maximum_amount: number;
  minimum_tenure_months: number;
  maximum_tenure_months: number;
  interest_rate: number;
  senior_citizen_extra: number;
  premature_penalty: number;
  tax_deducted: number;
  auto_renewal_allowed: number;
  status: string;
}

export interface OpenDepositInput {
  accountId: number;
  depositProductId: number;
  depositType: 'FD' | 'RD';
  principalAmount: number;
  tenureMonths: number;
  maturityInstruction: 'CreditSavings' | 'RenewPrincipal' | 'RenewPrincipalInterest';
  isSeniorCitizen?: boolean;
}

export class DepositsService {
  async getDepositProducts(tenantId: number): Promise<DepositProduct[]> {
    if (!getIsDatabaseConnected()) {
      return [
        {
          deposit_product_id: 1,
          tenant_id: tenantId || 1,
          product_code: 'FD_PLATINUM',
          product_name: 'Platinum Fixed Deposit',
          deposit_type: 'Fixed',
          currency_code: 'INR',
          minimum_amount: 10000,
          maximum_amount: 5000000,
          minimum_tenure_months: 6,
          maximum_tenure_months: 60,
          interest_rate: 7.25,
          senior_citizen_extra: 0.50,
          premature_penalty: 1.0,
          tax_deducted: 10,
          auto_renewal_allowed: 1,
          status: 'Active',
        },
        {
          deposit_product_id: 2,
          tenant_id: tenantId || 1,
          product_code: 'RD_SMART',
          product_name: 'Smart Wealth Recurring Deposit',
          deposit_type: 'Recurring',
          currency_code: 'INR',
          minimum_amount: 1000,
          maximum_amount: 100000,
          minimum_tenure_months: 12,
          maximum_tenure_months: 120,
          interest_rate: 6.85,
          senior_citizen_extra: 0.50,
          premature_penalty: 1.0,
          tax_deducted: 10,
          auto_renewal_allowed: 1,
          status: 'Active',
        },
      ];
    }

    return query<DepositProduct[]>(
      `SELECT * FROM fintech_deposit_product WHERE tenant_id = ? AND status = 'Active'`,
      [tenantId]
    );
  }

  async getCustomerDeposits(tenantId: number, customerId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          deposit_account_id: 1,
          tenant_id: tenantId || 1,
          customer_id: customerId || 1,
          account_id: 1,
          deposit_product_id: 1,
          deposit_number: 'FD10029381',
          deposit_type: 'FD',
          principal_amount: 50000,
          interest_rate: 7.25,
          tenure_months: 12,
          start_date: '2025-01-15',
          maturity_date: '2026-01-15',
          maturity_amount: 53724.84,
          maturity_instruction: 'CreditSavings',
          status: 'Active',
          product_name: 'Platinum Fixed Deposit',
          currency_code: 'INR',
          premature_penalty: 1.0,
          linked_account_number: '100011002233',
        },
      ];
    }

    return query(
      `SELECT da.*, dp.product_name, dp.currency_code, dp.premature_penalty, a.account_number as linked_account_number
       FROM fintech_deposit_account da
       JOIN fintech_deposit_product dp ON da.deposit_product_id = dp.deposit_product_id
       LEFT JOIN fintech_account a ON da.account_id = a.account_id
       WHERE da.tenant_id = ? AND da.customer_id = ?
       ORDER BY da.created_date DESC`,
      [tenantId, customerId]
    );
  }

  async getDepositById(tenantId: number, depositAccountId: number, customerId?: number) {
    const params: any[] = [tenantId, depositAccountId];
    let sql = `SELECT da.*, dp.product_name, dp.currency_code, dp.premature_penalty,
                      a.account_number as linked_account_number,
                      c.first_name, c.last_name, c.email
               FROM fintech_deposit_account da
               JOIN fintech_deposit_product dp ON da.deposit_product_id = dp.deposit_product_id
               LEFT JOIN fintech_account a ON da.account_id = a.account_id
               LEFT JOIN fintech_customer c ON da.customer_id = c.customer_id
               WHERE da.tenant_id = ? AND da.deposit_account_id = ?`;

    if (customerId) {
      sql += ` AND da.customer_id = ?`;
      params.push(customerId);
    }

    const rows = await query<any[]>(sql, params);
    return rows[0] || null;
  }

  calculateMaturity(principal: number, annualRate: number, tenureMonths: number, type: 'FD' | 'RD'): { maturityAmount: number; interestEarned: number } {
    const r = annualRate / 100;
    if (type === 'FD') {
      // Quarterly compounding: A = P * (1 + r/4)^(4 * t)
      const t = tenureMonths / 12;
      const n = 4;
      const maturityAmount = Math.round((principal * Math.pow(1 + r / n, n * t)) * 100) / 100;
      const interestEarned = Math.round((maturityAmount - principal) * 100) / 100;
      return { maturityAmount, interestEarned };
    } else {
      // Recurring deposit monthly compounding formula
      // M = P * [ (1+i)^n - 1 ] / (1 - (1+i)^(-1/3)) roughly or simple monthly accumulation
      const i = r / 12;
      let total = 0;
      for (let m = 1; m <= tenureMonths; m++) {
        total += principal * Math.pow(1 + i, m);
      }
      const maturityAmount = Math.round(total * 100) / 100;
      const totalInvested = principal * tenureMonths;
      const interestEarned = Math.round((maturityAmount - totalInvested) * 100) / 100;
      return { maturityAmount, interestEarned };
    }
  }

  async openDeposit(tenantId: number, customerId: number, input: OpenDepositInput) {
    if (!getIsDatabaseConnected()) {
      const rate = 7.25 + (input.isSeniorCitizen ? 0.5 : 0);
      const { maturityAmount } = this.calculateMaturity(input.principalAmount, rate, input.tenureMonths, input.depositType);
      const maturityDate = new Date();
      maturityDate.setMonth(maturityDate.getMonth() + input.tenureMonths);
      return {
        depositAccountId: Math.floor(Math.random() * 10000) + 10,
        depositNumber: `${input.depositType}${tenantId}${Date.now().toString().slice(-8)}`,
        depositType: input.depositType,
        principalAmount: input.principalAmount,
        interestRate: rate,
        tenureMonths: input.tenureMonths,
        maturityAmount,
        maturityDate: maturityDate.toISOString().split('T')[0],
        status: 'Active',
      };
    }

    return withTransaction(async (conn) => {
      // 1. Validate Product
      const [products]: any = await conn.query(
        `SELECT * FROM fintech_deposit_product
         WHERE deposit_product_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [input.depositProductId, tenantId]
      );
      if (!products.length) {
        throw new Error('Deposit product not found or inactive');
      }
      const product = products[0];

      // Validate bounds
      if (input.principalAmount < Number(product.minimum_amount)) {
        throw new Error(`Minimum deposit amount is ${product.minimum_amount}`);
      }
      if (product.maximum_amount && input.principalAmount > Number(product.maximum_amount)) {
        throw new Error(`Maximum deposit amount is ${product.maximum_amount}`);
      }
      if (input.tenureMonths < product.minimum_tenure_months || input.tenureMonths > product.maximum_tenure_months) {
        throw new Error(`Tenure must be between ${product.minimum_tenure_months} and ${product.maximum_tenure_months} months`);
      }

      // 2. Lock Source Account & Check Balance
      const [accounts]: any = await conn.query(
        `SELECT * FROM fintech_account
         WHERE account_id = ? AND customer_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [input.accountId, customerId, tenantId]
      );
      if (!accounts.length) {
        throw new Error('Linked savings/current account not found or inactive');
      }
      const account = accounts[0];
      const currentBal = Number(account.current_balance);
      if (currentBal < input.principalAmount) {
        throw new Error(`Insufficient funds in account ${account.account_number}. Available: ${currentBal}`);
      }

      // 3. Calculate Interest & Maturity
      let rate = Number(product.interest_rate);
      if (input.isSeniorCitizen && product.senior_citizen_extra) {
        rate += Number(product.senior_citizen_extra);
      }

      const { maturityAmount } = this.calculateMaturity(input.principalAmount, rate, input.tenureMonths, input.depositType);

      // Dates
      const startDate = new Date();
      const maturityDate = new Date();
      maturityDate.setMonth(maturityDate.getMonth() + input.tenureMonths);

      const depositNumber = `${input.depositType}${tenantId}${Date.now().toString().slice(-8)}`;

      // 4. Deduct Principal from Account
      const newBal = currentBal - input.principalAmount;
      await conn.query(
        `UPDATE fintech_account SET current_balance = ?, available_balance = ? WHERE account_id = ?`,
        [newBal, newBal, account.account_id]
      );

      // Ledger debit transaction
      const txnRef = generateReferenceNumber('DEP');
      await conn.query(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, currency, narration, transaction_status, route)
         VALUES (?, ?, ?, 'Debit', 'Internal', ?, ?, ?, ?, 'Success', 'BookTransfer')`,
        [
          tenantId,
          account.account_id,
          txnRef,
          input.principalAmount,
          newBal,
          account.currency_code,
          `Deposit opening: ${depositNumber} (${input.depositType})`,
        ]
      );

      // 5. Create Deposit Account Record
      const [depResult]: any = await conn.query(
        `INSERT INTO fintech_deposit_account
         (tenant_id, customer_id, account_id, deposit_product_id, deposit_number, deposit_type,
          principal_amount, interest_rate, tenure_months, start_date, maturity_date, maturity_amount,
          maturity_instruction, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
        [
          tenantId,
          customerId,
          account.account_id,
          input.depositProductId,
          depositNumber,
          input.depositType,
          input.principalAmount,
          rate,
          input.tenureMonths,
          startDate.toISOString().split('T')[0],
          maturityDate.toISOString().split('T')[0],
          maturityAmount,
          input.maturityInstruction || 'CreditSavings',
        ]
      );

      return {
        depositAccountId: depResult.insertId,
        depositNumber,
        depositType: input.depositType,
        principalAmount: input.principalAmount,
        interestRate: rate,
        tenureMonths: input.tenureMonths,
        maturityAmount,
        maturityDate: maturityDate.toISOString().split('T')[0],
        status: 'Active',
      };
    });
  }

  async closePrematureDeposit(tenantId: number, customerId: number, depositAccountId: number, reason?: string) {
    if (!getIsDatabaseConnected()) {
      const principal = 50000;
      const penaltyAmount = 500;
      return {
        depositAccountId,
        depositNumber: 'FD10029381',
        principalAmount: principal,
        penaltyAmount,
        refundAmount: principal - penaltyAmount,
        status: 'Premature',
      };
    }

    return withTransaction(async (conn) => {
      // 1. Lock Deposit Account
      const [deposits]: any = await conn.query(
        `SELECT da.*, dp.premature_penalty, a.currency_code
         FROM fintech_deposit_account da
         JOIN fintech_deposit_product dp ON da.deposit_product_id = dp.deposit_product_id
         JOIN fintech_account a ON da.account_id = a.account_id
         WHERE da.deposit_account_id = ? AND da.customer_id = ? AND da.tenant_id = ? AND da.status = 'Active' FOR UPDATE`,
        [depositAccountId, customerId, tenantId]
      );
      if (!deposits.length) {
        throw new Error('Active deposit account not found or already closed');
      }
      const dep = deposits[0];

      // 2. Calculate Payout
      const penaltyPct = Number(dep.premature_penalty || 1.0);
      const penaltyAmount = Math.round((Number(dep.principal_amount) * (penaltyPct / 100)) * 100) / 100;
      const refundAmount = Number(dep.principal_amount) - penaltyAmount;

      // 3. Lock linked account and credit refund
      const [accounts]: any = await conn.query(
        `SELECT * FROM fintech_account WHERE account_id = ? FOR UPDATE`,
        [dep.account_id]
      );
      const acc = accounts[0];
      const newBal = Number(acc.current_balance) + refundAmount;

      await conn.query(
        `UPDATE fintech_account SET current_balance = ?, available_balance = ? WHERE account_id = ?`,
        [newBal, newBal, acc.account_id]
      );

      // Ledger credit transaction
      const txnRef = generateReferenceNumber('PCL');
      await conn.query(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, currency, narration, transaction_status, route)
         VALUES (?, ?, ?, 'Credit', 'Internal', ?, ?, ?, ?, 'Success', 'BookTransfer')`,
        [
          tenantId,
          acc.account_id,
          txnRef,
          refundAmount,
          newBal,
          acc.currency_code,
          `Premature closure of ${dep.deposit_number} (Penalty: ${penaltyAmount})`,
        ]
      );

      // 4. Update deposit account status
      await conn.query(
        `UPDATE fintech_deposit_account SET status = 'Premature' WHERE deposit_account_id = ?`,
        [dep.deposit_account_id]
      );

      return {
        depositAccountId: dep.deposit_account_id,
        depositNumber: dep.deposit_number,
        principalAmount: Number(dep.principal_amount),
        penaltyAmount,
        refundAmount,
        status: 'Premature',
      };
    });
  }
}
