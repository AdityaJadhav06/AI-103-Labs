import { query, getIsDatabaseConnected } from '../../config/database.js';
import { hashPassword, generateCardCVV } from '../../utils/crypto.js';
import { Card } from '../../types/entities.js';

export class CardsService {
  async getCards(
    tenantId: number,
    options: {
      accountId?: number;
      customerId?: number;
      cardType?: string;
      status?: string;
    } = {}
  ) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          card_id: 1,
          tenant_id: tenantId,
          account_id: 1,
          card_number: '4532 8912 3456 7890',
          card_type: 'Debit',
          card_network: 'Visa',
          expiry_month: 12,
          expiry_year: 2029,
          daily_limit: 50000.00,
          international_enabled: 1,
          contactless_enabled: 1,
          status: 'Active',
          account_number: 'ACC-001',
          account_name: 'USD Operating Account',
        },
      ];
    }

    const conditions: string[] = ['c.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.accountId) {
      conditions.push('c.account_id = ?');
      params.push(options.accountId);
    }

    if (options.customerId) {
      conditions.push('a.customer_id = ?');
      params.push(options.customerId);
    }

    if (options.cardType) {
      conditions.push('c.card_type = ?');
      params.push(options.cardType);
    }

    if (options.status) {
      conditions.push('c.status = ?');
      params.push(options.status);
    }

    const whereClause = conditions.join(' AND ');

    const sql = `
      SELECT c.*,
             a.account_number,
             a.account_name,
             a.currency_code,
             cust.first_name,
             cust.last_name
      FROM fintech_card c
      LEFT JOIN fintech_account a ON c.account_id = a.account_id
      LEFT JOIN fintech_customer cust ON a.customer_id = cust.customer_id
      WHERE ${whereClause}
      ORDER BY c.card_id DESC
    `;

    return await query<any[]>(sql, params);
  }

  async getCardById(tenantId: number, cardId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        card_id: cardId,
        tenant_id: tenantId,
        account_id: 1,
        card_number: '4532 8912 3456 7890',
        card_type: 'Debit',
        card_network: 'Visa',
        expiry_month: 12,
        expiry_year: 2029,
        daily_limit: 50000.00,
        status: 'Active',
      };
    }

    const rows = await query<any[]>(
      `SELECT c.*, a.account_number, a.account_name, a.currency_code
       FROM fintech_card c
       LEFT JOIN fintech_account a ON c.account_id = a.account_id
       WHERE c.card_id = ? AND c.tenant_id = ? LIMIT 1`,
      [cardId, tenantId]
    );

    if (!rows || rows.length === 0) {
      throw new Error(`Card #${cardId} not found`);
    }

    const { cvv_hash, ...safeCard } = rows[0];
    return safeCard;
  }

  async issueCard(
    tenantId: number,
    data: {
      accountId: number;
      cardType: 'Debit' | 'Credit' | 'Prepaid';
      cardNetwork?: 'Visa' | 'Master' | 'RuPay' | 'Amex';
      dailyLimit?: number;
      internationalEnabled?: boolean;
      contactlessEnabled?: boolean;
    }
  ) {
    const network = data.cardNetwork || 'Visa';
    const now = new Date();
    const expiryMonth = now.getMonth() + 1;
    const expiryYear = now.getFullYear() + 5;

    // Generate random 16 digit card number
    const prefix = network === 'Visa' ? '4' : network === 'Master' ? '5' : '6';
    let rawDigits = prefix;
    for (let i = 0; i < 15; i++) {
      rawDigits += Math.floor(Math.random() * 10).toString();
    }
    const formattedCardNumber = rawDigits.match(/.{1,4}/g)?.join(' ') || rawDigits;

    const cvv = generateCardCVV();
    const cvvHash = await hashPassword(cvv);

    if (!getIsDatabaseConnected()) {
      return {
        card_id: 99,
        card_number: formattedCardNumber,
        card_type: data.cardType,
        card_network: network,
        expiry_month: expiryMonth,
        expiry_year: expiryYear,
        cvv, // Revealed only once upon creation
        daily_limit: data.dailyLimit || 50000.00,
        status: 'Active',
      };
    }

    const result: any = await query(
      `INSERT INTO fintech_card
       (tenant_id, account_id, card_number, card_type, card_network, expiry_month, expiry_year, cvv_hash, daily_limit, international_enabled, contactless_enabled, status, created_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', NOW())`,
      [
        tenantId,
        data.accountId,
        formattedCardNumber,
        data.cardType,
        network,
        expiryMonth,
        expiryYear,
        cvvHash,
        data.dailyLimit || 50000.00,
        data.internationalEnabled ? 1 : 0,
        data.contactlessEnabled ? 1 : 0,
      ]
    );

    return {
      card_id: result.insertId,
      card_number: formattedCardNumber,
      card_type: data.cardType,
      card_network: network,
      expiry_month: expiryMonth,
      expiry_year: expiryYear,
      cvv, // Reveal once to customer
      daily_limit: data.dailyLimit || 50000.00,
      status: 'Active',
    };
  }

  async updateCardStatus(
    tenantId: number,
    cardId: number,
    status: 'Active' | 'Blocked' | 'Expired'
  ) {
    if (!getIsDatabaseConnected()) {
      return { card_id: cardId, status };
    }

    await query(
      'UPDATE fintech_card SET status = ? WHERE card_id = ? AND tenant_id = ?',
      [status, cardId, tenantId]
    );

    return { card_id: cardId, status };
  }

  async updateCardLimits(
    tenantId: number,
    cardId: number,
    data: {
      daily_limit?: number;
      international_enabled?: boolean;
      contactless_enabled?: boolean;
    }
  ) {
    if (!getIsDatabaseConnected()) {
      return { card_id: cardId, ...data };
    }

    await query(
      `UPDATE fintech_card
       SET daily_limit = COALESCE(?, daily_limit),
           international_enabled = COALESCE(?, international_enabled),
           contactless_enabled = COALESCE(?, contactless_enabled)
       WHERE card_id = ? AND tenant_id = ?`,
      [
        data.daily_limit ?? null,
        data.international_enabled !== undefined ? (data.international_enabled ? 1 : 0) : null,
        data.contactless_enabled !== undefined ? (data.contactless_enabled ? 1 : 0) : null,
        cardId,
        tenantId,
      ]
    );

    return this.getCardById(tenantId, cardId);
  }
}

export const cardsService = new CardsService();
