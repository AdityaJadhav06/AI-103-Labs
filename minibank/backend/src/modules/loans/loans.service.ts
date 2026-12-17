import { query, getIsDatabaseConnected, withTransaction } from '../../config/database.js';
import { generateReferenceNumber } from '../../utils/crypto.js';

export class LoansService {
  calculateAmortizationSchedule(principal: number, annualRate: number, tenureMonths: number, startDate: Date = new Date()) {
    const monthlyRate = annualRate / 12 / 100;
    const emiAmount = Math.round(
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1)
    );

    const schedule = [];
    let runningPrincipal = principal;

    for (let i = 1; i <= tenureMonths; i++) {
      const interestPart = Math.round(runningPrincipal * monthlyRate * 100) / 100;
      let principalPart = Math.min(runningPrincipal, Math.round((emiAmount - interestPart) * 100) / 100);
      if (i === tenureMonths) {
        principalPart = runningPrincipal;
      }
      const closingPrincipal = Math.max(0, Math.round((runningPrincipal - principalPart) * 100) / 100);

      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + i);

      schedule.push({
        installmentNo: i,
        dueDate: dueDate.toISOString().split('T')[0],
        openingBalance: runningPrincipal,
        principalAmount: principalPart,
        interestAmount: interestPart,
        emiAmount: i === tenureMonths ? Math.round((principalPart + interestPart) * 100) / 100 : emiAmount,
        closingBalance: closingPrincipal,
        paymentStatus: 'Pending',
      });

      runningPrincipal = closingPrincipal;
    }

    return schedule;
  }
  async getLoanProducts(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          loan_product_id: 1,
          tenant_id: tenantId,
          product_code: 'PL001',
          product_name: 'Personal Flexi Loan',
          loan_category: 'Personal',
          minimum_amount: 50000,
          maximum_amount: 1500000,
          minimum_tenure: 12,
          maximum_tenure: 60,
          interest_rate: 10.50,
          processing_fee: 1.00,
          status: 'Active',
        },
        {
          loan_product_id: 2,
          tenant_id: tenantId,
          product_code: 'BL001',
          product_name: 'SME Business Working Capital',
          loan_category: 'Business',
          minimum_amount: 500000,
          maximum_amount: 10000000,
          minimum_tenure: 12,
          maximum_tenure: 84,
          interest_rate: 8.75,
          processing_fee: 1.50,
          status: 'Active',
        },
      ];
    }

    return await query<any[]>(
      'SELECT * FROM fintech_loan_product WHERE tenant_id = ? AND status = "Active"',
      [tenantId]
    );
  }

  async getLoanApplications(
    tenantId: number,
    options: {
      customerId?: number;
      status?: string;
    } = {}
  ) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          application_id: 1,
          tenant_id: tenantId,
          customer_id: 1,
          borrower_name: 'Aditya Kumar',
          facility_type: 'Personal Loan',
          requested_amount: 500000.00,
          tenure_months: 36,
          purpose: 'Home renovation',
          application_status: 'UnderReview',
        },
        {
          application_id: 2,
          tenant_id: tenantId,
          customer_id: 1,
          borrower_name: 'Priya Sharma',
          facility_type: 'Business Loan',
          requested_amount: 2500000.00,
          tenure_months: 60,
          purpose: 'Working capital expansion',
          application_status: 'UnderReview',
        },
      ];
    }

    const conditions: string[] = ['la.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.customerId) {
      conditions.push('la.customer_id = ?');
      params.push(options.customerId);
    }

    if (options.status) {
      conditions.push('la.application_status = ?');
      params.push(options.status);
    }

    const sql = `
      SELECT la.*,
             lp.product_name,
             lp.interest_rate,
             c.customer_no,
             c.email AS customer_email,
             (SELECT COUNT(*) FROM fintech_loan_attachment att WHERE att.application_id = la.application_id) AS attachments_count
      FROM fintech_loan_application la
      LEFT JOIN fintech_loan_product lp ON la.loan_product_id = lp.loan_product_id
      LEFT JOIN fintech_customer c ON la.customer_id = c.customer_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY la.application_id DESC
    `;

    return await query<any[]>(sql, params);
  }

  async applyForLoan(
    tenantId: number,
    data: {
      customerId: number;
      loanProductId?: number;
      requestedAmount: number;
      tenureMonths: number;
      purpose: string;
      borrowerName?: string;
      facilityType?: string;
    }
  ) {
    if (!getIsDatabaseConnected()) {
      return {
        application_id: 10,
        tenant_id: tenantId,
        customer_id: data.customerId,
        requested_amount: data.requestedAmount,
        tenure_months: data.tenureMonths,
        application_status: 'Submitted',
      };
    }

    const res: any = await query(
      `INSERT INTO fintech_loan_application
       (tenant_id, customer_id, loan_product_id, requested_amount, tenure_months, purpose, application_date, application_status, borrower_name, facility_type)
       VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'Submitted', ?, ?)`,
      [
        tenantId,
        data.customerId,
        data.loanProductId || null,
        data.requestedAmount,
        data.tenureMonths,
        data.purpose,
        data.borrowerName || 'Applicant',
        data.facilityType || 'Term Loan',
      ]
    );

    return {
      application_id: res.insertId,
      ...data,
      application_status: 'Submitted',
    };
  }

  /**
   * AI-Assisted Document & Fraud Verification for Loan Application
   */
  async getApplicationAttachments(applicationId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          attachment_id: 1,
          application_id: applicationId,
          file_name: 'bank_statement_6m.pdf',
          file_type: 'pdf',
          ai_verdict: 'Genuine',
          ai_confidence: 94.5,
          document_type: 'Bank Statement',
          eligibility_status: 'Eligible',
          max_eligible_amount: 1200000.00,
          ai_model_used: 'openai/gpt-4o-mini',
          ai_reasoning: 'Consistent salary credits observed with steady median balance.',
        },
      ];
    }

    return await query<any[]>(
      'SELECT * FROM fintech_loan_attachment WHERE application_id = ? ORDER BY attachment_id ASC',
      [applicationId]
    );
  }

  /**
   * Approve application and Disburse funds directly into customer account
   */
  async approveAndDisburse(
    tenantId: number,
    applicationId: number,
    disbursalAccountId: number,
    approvedByUserId?: number
  ) {
    if (!getIsDatabaseConnected()) {
      return {
        loan_id: 99,
        loan_number: 'LN-MOCK-99',
        disbursed_amount: 500000,
        loan_status: 'Active',
      };
    }

    return await withTransaction(async (conn) => {
      // 1. Fetch application
      const [appRows]: any = await conn.execute(
        'SELECT * FROM fintech_loan_application WHERE application_id = ? AND tenant_id = ? FOR UPDATE',
        [applicationId, tenantId]
      );

      if (!appRows || appRows.length === 0) {
        throw new Error('Loan application not found');
      }

      const app = appRows[0];
      if (app.application_status === 'Disbursed') {
        throw new Error('This loan application has already been disbursed');
      }

      const loanAmount = Number(app.requested_amount);
      const tenure = Number(app.tenure_months);
      const interestRate = 10.5; // Standard annual rate %

      // Calculate monthly EMI using standard formula: E = P * r * (1+r)^n / ((1+r)^n - 1)
      const monthlyRate = interestRate / 12 / 100;
      const emiAmount =
        Math.round(
          ((loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
            (Math.pow(1 + monthlyRate, tenure) - 1)) *
            100
        ) / 100;

      const loanNumber = `LN-${Math.floor(10000 + Math.random() * 90000)}`;

      // 2. Insert into fintech_loan
      const [loanRes]: any = await conn.execute(
        `INSERT INTO fintech_loan
         (tenant_id, application_id, loan_number, customer_id, account_id, sanctioned_amount, disbursed_amount, outstanding_amount, interest_rate, tenure_months, emi_amount, disbursement_date, maturity_date, loan_status, borrower_name, facility_type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? MONTH), 'Active', ?, ?)`,
        [
          tenantId,
          applicationId,
          loanNumber,
          app.customer_id,
          disbursalAccountId,
          loanAmount,
          loanAmount,
          loanAmount,
          interestRate,
          tenure,
          emiAmount,
          tenure,
          app.borrower_name || 'Borrower',
          app.facility_type || 'Term Facility',
        ]
      );

      const loanId = loanRes.insertId;

      // 3. Generate full EMI Amortization Schedule
      let runningPrincipal = loanAmount;
      for (let i = 1; i <= tenure; i++) {
        const interestPart = Math.round(runningPrincipal * monthlyRate * 100) / 100;
        const principalPart = Math.min(runningPrincipal, Math.round((emiAmount - interestPart) * 100) / 100);
        const closingPrincipal = Math.max(0, Math.round((runningPrincipal - principalPart) * 100) / 100);

        await conn.execute(
          `INSERT INTO fintech_emi_schedule
           (loan_id, installment_no, due_date, opening_balance, principal_amount, interest_amount, emi_amount, closing_balance, payment_status)
           VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL ? MONTH), ?, ?, ?, ?, ?, 'Pending')`,
          [
            loanId,
            i,
            i,
            runningPrincipal,
            principalPart,
            interestPart,
            emiAmount,
            closingPrincipal,
          ]
        );

        runningPrincipal = closingPrincipal;
      }

      // 4. Credit disbursed funds to customer account
      const [accRows]: any = await conn.execute(
        'SELECT * FROM fintech_account WHERE account_id = ? AND tenant_id = ? FOR UPDATE',
        [disbursalAccountId, tenantId]
      );

      if (accRows.length > 0) {
        const acc = accRows[0];
        const newBalance = Number(acc.available_balance) + loanAmount;
        await conn.execute(
          'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
          [newBalance, Number(acc.ledger_balance) + loanAmount, disbursalAccountId]
        );

        // Record credit transaction
        await conn.execute(
          `INSERT INTO fintech_transaction
           (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, sender_name, currency, created_date)
           VALUES (?, ?, ?, 'Credit', 'Branch', ?, ?, 'Loan Disbursal Credit', NOW(), 'Success', 'Loan Lending Desk', ?, NOW())`,
          [
            tenantId,
            disbursalAccountId,
            `TXN-LN-${loanNumber}`,
            loanAmount,
            newBalance,
            acc.currency_code,
          ]
        );
      }

      // 5. Update application status to Disbursed
      await conn.execute(
        'UPDATE fintech_loan_application SET application_status = "Disbursed", assigned_to = ? WHERE application_id = ?',
        [approvedByUserId || null, applicationId]
      );

      return {
        loan_id: loanId,
        loan_number: loanNumber,
        sanctioned_amount: loanAmount,
        disbursed_amount: loanAmount,
        emi_amount: emiAmount,
        tenure_months: tenure,
        status: 'Active',
      };
    });
  }

  async getLoans(
    tenantId: number,
    options: {
      customerId?: number;
      status?: string;
    } = {}
  ) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          loan_id: 1,
          tenant_id: tenantId,
          loan_number: 'LN-48291',
          borrower_name: 'Meridian Logistics Corp',
          facility_type: 'Syndicated Term Loan',
          sanctioned_amount: 105000000.00,
          disbursed_amount: 105000000.00,
          outstanding_amount: 105000000.00,
          interest_rate: 6.45,
          tenure_months: 60,
          emi_amount: 2345000.00,
          loan_status: 'Active',
        },
      ];
    }

    const conditions: string[] = ['l.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.customerId) {
      conditions.push('l.customer_id = ?');
      params.push(options.customerId);
    }

    if (options.status) {
      conditions.push('l.loan_status = ?');
      params.push(options.status);
    }

    const sql = `
      SELECT l.*,
             a.account_number,
             a.account_name,
             c.first_name,
             c.last_name,
             c.customer_no
      FROM fintech_loan l
      LEFT JOIN fintech_account a ON l.account_id = a.account_id
      LEFT JOIN fintech_customer c ON l.customer_id = c.customer_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY l.loan_id DESC
    `;

    return await query<any[]>(sql, params);
  }

  async getLoanDetails(tenantId: number, loanId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        loan_id: loanId,
        tenant_id: tenantId,
        loan_number: 'LN-48291',
        borrower_name: 'Meridian Logistics Corp',
        emiSchedule: [],
        payments: [],
      };
    }

    const loanRows = await query<any[]>(
      `SELECT l.*, a.account_number, a.currency_code
       FROM fintech_loan l
       LEFT JOIN fintech_account a ON l.account_id = a.account_id
       WHERE l.loan_id = ? AND l.tenant_id = ? LIMIT 1`,
      [loanId, tenantId]
    );

    if (!loanRows || loanRows.length === 0) {
      throw new Error(`Loan #${loanId} not found`);
    }

    const loan = loanRows[0];

    const [schedule, payments] = await Promise.all([
      query<any[]>('SELECT * FROM fintech_emi_schedule WHERE loan_id = ? ORDER BY installment_no ASC', [loanId]),
      query<any[]>('SELECT * FROM fintech_loan_payment WHERE loan_id = ? ORDER BY payment_date DESC', [loanId]),
    ]);

    return {
      ...loan,
      schedule,
      payments,
    };
  }

  /**
   * Repay an EMI installment
   */
  async repayEMI(
    tenantId: number,
    loanId: number,
    emiId: number,
    paymentAmount: number,
    paymentMode: 'AutoDebit' | 'UPI' | 'NEFT' | 'IMPS' = 'AutoDebit'
  ) {
    if (!getIsDatabaseConnected()) {
      return {
        payment_id: 1,
        loan_id: loanId,
        emi_id: emiId,
        status: 'Success',
      };
    }

    return await withTransaction(async (conn) => {
      // 1. Fetch EMI record
      const [emiRows]: any = await conn.execute(
        'SELECT * FROM fintech_emi_schedule WHERE emi_id = ? AND loan_id = ? FOR UPDATE',
        [emiId, loanId]
      );

      if (!emiRows || emiRows.length === 0) {
        throw new Error('EMI installment record not found');
      }

      const emi = emiRows[0];
      if (emi.payment_status === 'Paid') {
        throw new Error('This EMI installment has already been paid');
      }

      // 2. Fetch active loan
      const [loanRows]: any = await conn.execute(
        'SELECT * FROM fintech_loan WHERE loan_id = ? AND tenant_id = ? FOR UPDATE',
        [loanId, tenantId]
      );

      if (!loanRows || loanRows.length === 0) {
        throw new Error('Loan record not found');
      }

      const loan = loanRows[0];

      // Deduct from linked account if AutoDebit
      if (paymentMode === 'AutoDebit') {
        const [accRows]: any = await conn.execute(
          'SELECT * FROM fintech_account WHERE account_id = ? FOR UPDATE',
          [loan.account_id]
        );
        if (accRows.length > 0) {
          const acc = accRows[0];
          if (Number(acc.available_balance) < paymentAmount) {
            throw new Error('Insufficient balance in borrower account for AutoDebit repayment');
          }
          const newBal = Number(acc.available_balance) - paymentAmount;
          await conn.execute(
            'UPDATE fintech_account SET available_balance = ?, ledger_balance = ? WHERE account_id = ?',
            [newBal, Number(acc.ledger_balance) - paymentAmount, loan.account_id]
          );

          await conn.execute(
            `INSERT INTO fintech_transaction
             (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, receiver_name, currency, created_date)
             VALUES (?, ?, ?, 'Debit', 'Branch', ?, ?, 'EMI AutoDebit Repayment', NOW(), 'Success', 'Loan Department', ?, NOW())`,
            [
              tenantId,
              loan.account_id,
              generateReferenceNumber('EMI'),
              paymentAmount,
              newBal,
              acc.currency_code,
            ]
          );
        }
      }

      // 3. Mark EMI paid
      await conn.execute(
        'UPDATE fintech_emi_schedule SET payment_status = "Paid", payment_date = NOW() WHERE emi_id = ?',
        [emiId]
      );

      // 4. Reduce loan outstanding
      const newOutstanding = Math.max(0, Number(loan.outstanding_amount) - Number(emi.principal_amount));
      const newStatus = newOutstanding === 0 ? 'Closed' : 'Active';

      await conn.execute(
        'UPDATE fintech_loan SET outstanding_amount = ?, loan_status = ? WHERE loan_id = ?',
        [newOutstanding, newStatus, loanId]
      );

      // 5. Record loan payment
      const [payResult]: any = await conn.execute(
        `INSERT INTO fintech_loan_payment
         (loan_id, emi_id, payment_mode, payment_amount, principal_paid, interest_paid, penalty_paid, payment_date, reference_number, status)
         VALUES (?, ?, ?, ?, ?, ?, 0.00, NOW(), ?, 'Success')`,
        [
          loanId,
          emiId,
          paymentMode,
          paymentAmount,
          emi.principal_amount,
          emi.interest_amount,
          generateReferenceNumber('PAY'),
        ]
      );

      return {
        payment_id: payResult.insertId,
        loan_id: loanId,
        emi_id: emiId,
        amount_paid: paymentAmount,
        new_outstanding: newOutstanding,
        status: 'Success',
      };
    });
  }
}

export const loansService = new LoansService();
