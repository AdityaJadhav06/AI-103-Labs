import PDFDocument from 'pdfkit';
import { Transaction, Account, Customer, Tenant } from '../types/entities.js';

export interface StatementData {
  tenant: Tenant;
  customer: Customer;
  account: Account;
  startDate: string;
  endDate: string;
  transactions: Transaction[];
  openingBalance: number;
  closingBalance: number;
  totalCredit: number;
  totalDebit: number;
}

export function generateAccountStatementPDF(data: StatementData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      const buffers: Buffer[] = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      // Header Branding
      doc
        .fillColor('#0f172a')
        .fontSize(20)
        .text(data.tenant.tenant_name || 'GlobalBank Core Banking', { align: 'left' });

      doc
        .fontSize(9)
        .fillColor('#64748b')
        .text(`Official Account Statement | Generated: ${new Date().toUTCString()}`, { align: 'left' });

      doc.moveDown(1);
      doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
      doc.moveDown(1);

      // Account & Customer Details (2 Columns)
      const startY = doc.y;

      doc.fillColor('#0f172a').fontSize(11).text('Account Holder Details', 40, startY, { underline: true });
      doc.fontSize(9).fillColor('#334155');
      doc.text(`Name: ${data.customer.first_name} ${data.customer.last_name || ''}`);
      if (data.customer.company_name) doc.text(`Company: ${data.customer.company_name}`);
      doc.text(`Email: ${data.customer.email || 'N/A'}`);
      doc.text(`Mobile: ${data.customer.mobile || 'N/A'}`);
      doc.text(`Customer ID: ${data.customer.customer_no}`);

      doc.fillColor('#0f172a').fontSize(11).text('Account Summary', 300, startY, { underline: true });
      doc.fontSize(9).fillColor('#334155');
      doc.text(`Account No: ${data.account.account_number}`, 300);
      doc.text(`Account Type: ${data.account.account_category}`, 300);
      doc.text(`Currency: ${data.account.currency_code}`, 300);
      doc.text(`Statement Period: ${data.startDate} to ${data.endDate}`, 300);
      doc.text(`Opening Balance: ${data.account.currency_code} ${Number(data.openingBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 300);
      doc.text(`Closing Balance: ${data.account.currency_code} ${Number(data.closingBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 300);

      doc.moveDown(2);

      // Financial Metrics Bar
      const summaryY = doc.y + 15;
      doc.rect(40, summaryY, 515, 30).fill('#f8fafc');
      doc.fillColor('#166534').fontSize(9).text(`Total Deposits: +${data.account.currency_code} ${Number(data.totalCredit).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 55, summaryY + 10);
      doc.fillColor('#991b1b').fontSize(9).text(`Total Withdrawals: -${data.account.currency_code} ${Number(data.totalDebit).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, 320, summaryY + 10);

      doc.y = summaryY + 45;

      // Transactions Table Header
      doc.fillColor('#0f172a').fontSize(11).text('Transaction History', 40, doc.y, { underline: true });
      doc.moveDown(0.5);

      const tableTop = doc.y;
      doc.rect(40, tableTop, 515, 20).fill('#0f172a');
      doc.fillColor('#ffffff').fontSize(8);
      doc.text('DATE', 45, tableTop + 6);
      doc.text('REF NO / NARRATION', 120, tableTop + 6);
      doc.text('CHANNEL', 320, tableTop + 6);
      doc.text('DEBIT', 390, tableTop + 6, { width: 50, align: 'right' });
      doc.text('CREDIT', 450, tableTop + 6, { width: 50, align: 'right' });
      doc.text('BALANCE', 505, tableTop + 6, { width: 45, align: 'right' });

      let currentY = tableTop + 24;

      // Rows
      for (const txn of data.transactions) {
        if (currentY > 750) {
          doc.addPage();
          currentY = 40;
        }

        const isCredit = txn.transaction_type === 'Credit';
        const dateStr = txn.transaction_date ? txn.transaction_date.substring(0, 10) : 'N/A';
        const narration = txn.narration || txn.reference_number || 'Transfer';

        doc.fillColor('#334155').fontSize(8);
        doc.text(dateStr, 45, currentY);
        doc.text(narration.length > 35 ? narration.slice(0, 32) + '...' : narration, 120, currentY);
        doc.text(txn.channel || 'Internal', 320, currentY);

        if (!isCredit) {
          doc.fillColor('#b91c1c').text(Number(txn.amount).toFixed(2), 390, currentY, { width: 50, align: 'right' });
          doc.fillColor('#94a3b8').text('-', 450, currentY, { width: 50, align: 'right' });
        } else {
          doc.fillColor('#94a3b8').text('-', 390, currentY, { width: 50, align: 'right' });
          doc.fillColor('#15803d').text(Number(txn.amount).toFixed(2), 450, currentY, { width: 50, align: 'right' });
        }

        doc.fillColor('#0f172a').text(Number(txn.balance_after || 0).toFixed(2), 505, currentY, { width: 45, align: 'right' });

        currentY += 18;
        doc.strokeColor('#f1f5f9').lineWidth(0.5).moveTo(40, currentY - 2).lineTo(555, currentY - 2).stroke();
      }

      // Footer
      doc.fontSize(8).fillColor('#94a3b8').text('This is a system generated document and does not require physical signature.', 40, 780, { align: 'center', width: 515 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
