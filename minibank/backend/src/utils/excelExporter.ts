import ExcelJS from 'exceljs';
import { Transaction } from '../types/entities.js';

export async function exportTransactionsExcel(
  transactions: Transaction[],
  title = 'Transactions Report'
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'MiniBank Core System';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Transactions');

  worksheet.columns = [
    { header: 'ID', key: 'transaction_id', width: 10 },
    { header: 'Date', key: 'transaction_date', width: 20 },
    { header: 'Reference', key: 'reference_number', width: 22 },
    { header: 'Account ID', key: 'account_id', width: 15 },
    { header: 'Type', key: 'transaction_type', width: 12 },
    { header: 'Channel', key: 'channel', width: 14 },
    { header: 'Currency', key: 'currency', width: 10 },
    { header: 'Amount', key: 'amount', width: 18 },
    { header: 'Balance After', key: 'balance_after', width: 18 },
    { header: 'Status', key: 'transaction_status', width: 14 },
    { header: 'Sender', key: 'sender_name', width: 25 },
    { header: 'Receiver', key: 'receiver_name', width: 25 },
    { header: 'Narration', key: 'narration', width: 35 },
  ];

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF0F172A' },
  };

  transactions.forEach((txn) => {
    worksheet.addRow({
      transaction_id: txn.transaction_id,
      transaction_date: txn.transaction_date,
      reference_number: txn.reference_number,
      account_id: txn.account_id,
      transaction_type: txn.transaction_type,
      channel: txn.channel,
      currency: txn.currency,
      amount: Number(txn.amount),
      balance_after: Number(txn.balance_after),
      transaction_status: txn.transaction_status,
      sender_name: txn.sender_name || '',
      receiver_name: txn.receiver_name || '',
      narration: txn.narration || '',
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
