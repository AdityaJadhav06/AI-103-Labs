import { query, withTransaction, getIsDatabaseConnected } from '../../config/database.js';
import { generateReferenceNumber } from '../../utils/crypto.js';

export interface Wallet {
  wallet_id: number;
  tenant_id: number;
  customer_id: number;
  wallet_number: string;
  wallet_type: 'Customer' | 'Merchant' | 'Corporate';
  balance: number;
  status: 'Active' | 'Blocked' | 'Closed';
  created_date: string;
}

export class WalletService {
  async getOrCreateWallet(tenantId: number, customerId: number, walletType: 'Customer' | 'Merchant' | 'Corporate' = 'Customer'): Promise<Wallet> {
    if (!getIsDatabaseConnected()) {
      return {
        wallet_id: 1,
        tenant_id: tenantId || 1,
        customer_id: customerId || 1,
        wallet_number: 'WAL100029381',
        wallet_type: walletType,
        balance: 12500.00,
        status: 'Active',
        created_date: new Date().toISOString(),
      };
    }

    const existing = await query<Wallet[]>(
      `SELECT * FROM fintech_wallet WHERE tenant_id = ? AND customer_id = ?`,
      [tenantId, customerId]
    );

    if (existing.length > 0) {
      return existing[0];
    }

    const walletNumber = `WAL${tenantId}${Date.now().toString().slice(-8)}`;
    const result: any = await query(
      `INSERT INTO fintech_wallet (tenant_id, customer_id, wallet_number, wallet_type, balance, status)
       VALUES (?, ?, ?, ?, 0.00, 'Active')`,
      [tenantId, customerId, walletNumber, walletType]
    );

    return {
      wallet_id: result.insertId,
      tenant_id: tenantId,
      customer_id: customerId,
      wallet_number: walletNumber,
      wallet_type: walletType,
      balance: 0.00,
      status: 'Active',
      created_date: new Date().toISOString(),
    };
  }

  async topUpWallet(tenantId: number, customerId: number, accountId: number, amount: number) {
    if (amount <= 0) throw new Error('Top-up amount must be greater than 0');

    if (!getIsDatabaseConnected()) {
      return {
        walletId: 1,
        walletBalance: 12500 + amount,
        accountBalance: 75000 - amount,
        referenceNumber: generateReferenceNumber('WTP'),
        amount,
      };
    }

    return withTransaction(async (conn) => {
      // 1. Lock and verify source bank account
      const [accounts]: any = await conn.query(
        `SELECT * FROM fintech_account WHERE account_id = ? AND customer_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [accountId, customerId, tenantId]
      );
      if (!accounts.length) throw new Error('Bank account not found or inactive');
      const account = accounts[0];

      if (Number(account.current_balance) < amount) {
        throw new Error(`Insufficient funds in account ${account.account_number}. Balance: ${account.current_balance}`);
      }

      // 2. Lock and verify wallet
      let [wallets]: any = await conn.query(
        `SELECT * FROM fintech_wallet WHERE customer_id = ? AND tenant_id = ? FOR UPDATE`,
        [customerId, tenantId]
      );

      let walletId: number;
      let newWalletBal: number;

      if (!wallets.length) {
        const walletNumber = `WAL${tenantId}${Date.now().toString().slice(-8)}`;
        const [res]: any = await conn.query(
          `INSERT INTO fintech_wallet (tenant_id, customer_id, wallet_number, wallet_type, balance, status)
           VALUES (?, ?, ?, 'Customer', ?, 'Active')`,
          [tenantId, customerId, walletNumber, amount]
        );
        walletId = res.insertId;
        newWalletBal = amount;
      } else {
        const wallet = wallets[0];
        if (wallet.status !== 'Active') throw new Error('Wallet is not active');
        walletId = wallet.wallet_id;
        newWalletBal = Number(wallet.balance) + amount;
        await conn.query(`UPDATE fintech_wallet SET balance = ? WHERE wallet_id = ?`, [newWalletBal, walletId]);
      }

      // 3. Deduct from account
      const newAccBal = Number(account.current_balance) - amount;
      await conn.query(
        `UPDATE fintech_account SET current_balance = ?, available_balance = ? WHERE account_id = ?`,
        [newAccBal, newAccBal, account.account_id]
      );

      // 4. Ledger entry for bank account
      const refNumber = generateReferenceNumber('WTP');
      await conn.query(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, currency, narration, transaction_status, route)
         VALUES (?, ?, ?, 'Debit', 'Internal', ?, ?, ?, ?, 'Success', 'WalletTopUp')`,
        [
          tenantId,
          account.account_id,
          refNumber,
          amount,
          newAccBal,
          account.currency_code,
          `Wallet Recharge - Ref: ${refNumber}`,
        ]
      );

      return {
        walletId,
        walletBalance: newWalletBal,
        accountBalance: newAccBal,
        referenceNumber: refNumber,
        amount,
      };
    });
  }

  async transferP2P(tenantId: number, senderCustomerId: number, targetWalletNumber: string, amount: number, remarks?: string) {
    if (amount <= 0) throw new Error('Transfer amount must be greater than 0');

    if (!getIsDatabaseConnected()) {
      return {
        referenceNumber: generateReferenceNumber('WP2P'),
        amount,
        senderBalance: 12500 - amount,
        receiverWalletNumber: targetWalletNumber,
        receiverName: 'Recipient Customer',
        remarks: remarks || 'P2P Wallet Transfer',
      };
    }

    return withTransaction(async (conn) => {
      // 1. Lock sender wallet
      const [senders]: any = await conn.query(
        `SELECT * FROM fintech_wallet WHERE customer_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [senderCustomerId, tenantId]
      );
      if (!senders.length) throw new Error('Sender wallet not found or inactive');
      const sender = senders[0];

      if (Number(sender.balance) < amount) {
        throw new Error(`Insufficient wallet balance. Available: ${sender.balance}`);
      }

      // 2. Lock receiver wallet
      const [receivers]: any = await conn.query(
        `SELECT w.*, c.first_name, c.last_name
         FROM fintech_wallet w
         JOIN fintech_customer c ON w.customer_id = c.customer_id
         WHERE w.wallet_number = ? AND w.tenant_id = ? AND w.status = 'Active' FOR UPDATE`,
        [targetWalletNumber, tenantId]
      );
      if (!receivers.length) throw new Error('Target wallet not found or inactive');
      const receiver = receivers[0];

      if (sender.wallet_id === receiver.wallet_id) {
        throw new Error('Cannot transfer to your own wallet');
      }

      // 3. Update balances
      const senderBal = Number(sender.balance) - amount;
      const receiverBal = Number(receiver.balance) + amount;

      await conn.query(`UPDATE fintech_wallet SET balance = ? WHERE wallet_id = ?`, [senderBal, sender.wallet_id]);
      await conn.query(`UPDATE fintech_wallet SET balance = ? WHERE wallet_id = ?`, [receiverBal, receiver.wallet_id]);

      const refNumber = generateReferenceNumber('WP2P');

      // 4. Create Payment Order record
      await conn.query(
        `INSERT INTO fintech_payment_order
         (tenant_id, customer_id, wallet_id, payment_reference, payment_channel, payment_type, amount, currency,
          payment_status, sender_name, receiver_name, compliance_status, priority, rail_type)
         VALUES (?, ?, ?, ?, 'Wallet', 'P2P', ?, 'INR', 'Success', ?, ?, 'clear', 'instant', 'DigitalWallet')`,
        [
          tenantId,
          senderCustomerId,
          sender.wallet_id,
          refNumber,
          amount,
          `Wallet ${sender.wallet_number}`,
          `${receiver.first_name} ${receiver.last_name || ''} (${receiver.wallet_number})`,
        ]
      );

      return {
        referenceNumber: refNumber,
        amount,
        senderBalance: senderBal,
        receiverWalletNumber: targetWalletNumber,
        receiverName: `${receiver.first_name} ${receiver.last_name || ''}`,
        remarks: remarks || 'P2P Wallet Transfer',
      };
    });
  }

  async withdrawToAccount(tenantId: number, customerId: number, accountId: number, amount: number) {
    if (amount <= 0) throw new Error('Withdrawal amount must be greater than 0');

    if (!getIsDatabaseConnected()) {
      return {
        referenceNumber: generateReferenceNumber('WDR'),
        amount,
        walletBalance: 12500 - amount,
        accountBalance: 75000 + amount,
      };
    }

    return withTransaction(async (conn) => {
      // 1. Lock wallet
      const [wallets]: any = await conn.query(
        `SELECT * FROM fintech_wallet WHERE customer_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [customerId, tenantId]
      );
      if (!wallets.length) throw new Error('Wallet not found or inactive');
      const wallet = wallets[0];

      if (Number(wallet.balance) < amount) {
        throw new Error(`Insufficient wallet balance. Available: ${wallet.balance}`);
      }

      // 2. Lock account
      const [accounts]: any = await conn.query(
        `SELECT * FROM fintech_account WHERE account_id = ? AND customer_id = ? AND tenant_id = ? AND status = 'Active' FOR UPDATE`,
        [accountId, customerId, tenantId]
      );
      if (!accounts.length) throw new Error('Account not found or inactive');
      const account = accounts[0];

      // 3. Update balances
      const newWalletBal = Number(wallet.balance) - amount;
      const newAccBal = Number(account.current_balance) + amount;

      await conn.query(`UPDATE fintech_wallet SET balance = ? WHERE wallet_id = ?`, [newWalletBal, wallet.wallet_id]);
      await conn.query(
        `UPDATE fintech_account SET current_balance = ?, available_balance = ? WHERE account_id = ?`,
        [newAccBal, newAccBal, account.account_id]
      );

      const refNumber = generateReferenceNumber('WDR');

      // 4. Ledger credit transaction
      await conn.query(
        `INSERT INTO fintech_transaction
         (tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, currency, narration, transaction_status, route)
         VALUES (?, ?, ?, 'Credit', 'Internal', ?, ?, ?, ?, 'Success', 'WalletWithdrawal')`,
        [
          tenantId,
          account.account_id,
          refNumber,
          amount,
          newAccBal,
          account.currency_code,
          `Withdrawal from Wallet ${wallet.wallet_number}`,
        ]
      );

      return {
        referenceNumber: refNumber,
        amount,
        walletBalance: newWalletBal,
        accountBalance: newAccBal,
      };
    });
  }
}
