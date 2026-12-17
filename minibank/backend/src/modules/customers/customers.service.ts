import { query, getIsDatabaseConnected, withTransaction } from '../../config/database.js';
import { Customer } from '../../types/entities.js';

export class CustomersService {
  async getCustomers(
    tenantId: number,
    options: {
      search?: string;
      kycStatus?: string;
      customerType?: string;
      page?: number;
      limit?: number;
    } = {}
  ) {
    const page = options.page || 1;
    const limit = options.limit || 20;
    const offset = (page - 1) * limit;

    if (!getIsDatabaseConnected()) {
      return {
        customers: [
          {
            customer_id: 1,
            tenant_id: tenantId,
            customer_no: 'CUST-001',
            customer_type: 'Corporate',
            first_name: 'JPMorgan',
            last_name: 'Chase',
            company_name: 'JPMorgan Chase NY',
            email: 'treasury@jpmorgan.com',
            mobile: '+1-212-555-0100',
            kyc_status: 'Verified',
            risk_rating: 'Low',
            accounts_count: 2,
            total_balance: 288400000.00,
          },
          {
            customer_id: 2,
            tenant_id: tenantId,
            customer_no: 'CUST-002',
            customer_type: 'Corporate',
            first_name: 'Deutsche',
            last_name: 'Bank',
            company_name: 'Deutsche Bank AG',
            email: 'settlement@db.com',
            mobile: '+49-69-555-0200',
            kyc_status: 'Verified',
            risk_rating: 'Low',
            accounts_count: 1,
            total_balance: 195200000.00,
          },
          {
            customer_id: 7,
            tenant_id: tenantId,
            customer_no: 'CUST-006',
            customer_type: 'Corporate',
            first_name: 'Apex',
            last_name: 'Sovereign Wealth Fund',
            company_name: 'Apex Sovereign Wealth Fund',
            email: 'treasury@apex.sg',
            mobile: '+65-6800-1122',
            kyc_status: 'Verified',
            risk_rating: 'Low',
            accounts_count: 0,
            total_balance: 0.00,
          },
        ],
        total: 3,
        page,
        limit,
      };
    }

    const conditions: string[] = ['c.tenant_id = ?'];
    const params: any[] = [tenantId];

    if (options.kycStatus) {
      conditions.push('c.kyc_status = ?');
      params.push(options.kycStatus);
    }

    if (options.customerType) {
      conditions.push('c.customer_type = ?');
      params.push(options.customerType);
    }

    if (options.search) {
      const s = `%${options.search}%`;
      conditions.push(
        '(c.first_name LIKE ? OR c.last_name LIKE ? OR c.company_name LIKE ? OR c.customer_no LIKE ? OR c.email LIKE ? OR c.mobile LIKE ? OR c.pan_number LIKE ?)'
      );
      params.push(s, s, s, s, s, s, s);
    }

    const whereClause = conditions.join(' AND ');

    // Total count
    const countSql = `SELECT COUNT(*) as total FROM fintech_customer c WHERE ${whereClause}`;
    const countRows: any = await query(countSql, params);
    const total = countRows[0]?.total || 0;

    // Paginated list with account summaries
    const listSql = `
      SELECT c.customer_id, c.customer_no, c.tenant_id, c.first_name, c.last_name, c.email, c.kyc_status, c.customer_type, c.created_date,
        COUNT(a.account_id) AS accounts_count,
        COALESCE(SUM(a.available_balance), 0) AS total_balance
      FROM fintech_customer c
      LEFT JOIN fintech_account a ON c.customer_id = a.customer_id AND c.tenant_id = a.tenant_id
      WHERE ${whereClause}
      GROUP BY c.customer_id
      ORDER BY c.customer_id DESC
      LIMIT ? OFFSET ?
    `;

    const customers: any = await query(listSql, [...params, limit, offset]);

    return {
      customers,
      total,
      page,
      limit,
    };
  }

  async getCustomerById(tenantId: number, customerId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        customer_id: customerId,
        tenant_id: tenantId,
        customer_no: 'CUST-001',
        first_name: 'JPMorgan',
        last_name: 'Chase',
        email: 'treasury@jpmorgan.com',
        kyc_status: 'Verified',
        accounts: [],
        addresses: [],
        documents: [],
      };
    }

    const custRows = await query<any[]>(
      'SELECT * FROM fintech_customer WHERE customer_id = ? AND tenant_id = ? LIMIT 1',
      [customerId, tenantId]
    );

    if (!custRows || custRows.length === 0) {
      throw new Error(`Customer with ID ${customerId} not found`);
    }

    const customer = custRows[0];

    const [addresses, documents, accounts, riskProfile] = await Promise.all([
      query<any[]>('SELECT * FROM fintech_customer_address WHERE customer_id = ?', [customerId]),
      query<any[]>('SELECT * FROM fintech_customer_document WHERE customer_id = ?', [customerId]),
      query<any[]>('SELECT * FROM fintech_account WHERE customer_id = ?', [customerId]),
      query<any[]>('SELECT * FROM fintech_risk_profile WHERE customer_id = ? LIMIT 1', [customerId]),
    ]);

    const { password_hash, mfa_secret, account_pin, ...safeCustomer } = customer;

    return {
      ...safeCustomer,
      addresses,
      documents,
      accounts,
      riskProfile: riskProfile[0] || null,
    };
  }

  async updateKYCStatus(
    tenantId: number,
    customerId: number,
    status: 'Verified' | 'Rejected' | 'Pending',
    riskRating?: string
  ) {
    if (!getIsDatabaseConnected()) {
      return { customer_id: customerId, kyc_status: status, risk_rating: riskRating };
    }

    await query(
      `UPDATE fintech_customer
       SET kyc_status = ?,
           risk_rating = COALESCE(?, risk_rating)
       WHERE customer_id = ? AND tenant_id = ?`,
      [status, riskRating || null, customerId, tenantId]
    );

    return this.getCustomerById(tenantId, customerId);
  }

  async addAddress(
    customerId: number,
    data: {
      address_type: 'Home' | 'Office' | 'Communication';
      address1: string;
      address2?: string;
      city: string;
      state: string;
      country: string;
      postal_code?: string;
    }
  ) {
    if (!getIsDatabaseConnected()) {
      return { address_id: 1, customer_id: customerId, ...data };
    }

    const res: any = await query(
      `INSERT INTO fintech_customer_address
       (customer_id, address_type, address1, address2, city, state, country, postal_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        data.address_type,
        data.address1,
        data.address2 || null,
        data.city,
        data.state,
        data.country,
        data.postal_code || null,
      ]
    );

    return {
      address_id: res.insertId,
      customer_id: customerId,
      ...data,
    };
  }

  async addDocument(
    customerId: number,
    data: {
      document_type: string;
      document_number: string;
      blob_url: string;
      verified?: boolean;
    }
  ) {
    if (!getIsDatabaseConnected()) {
      return { document_id: 1, customer_id: customerId, ...data };
    }

    const res: any = await query(
      `INSERT INTO fintech_customer_document
       (customer_id, document_type, document_number, blob_url, verified, uploaded_date)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [
        customerId,
        data.document_type,
        data.document_number,
        data.blob_url,
        data.verified ? 1 : 0,
      ]
    );

    return {
      document_id: res.insertId,
      customer_id: customerId,
      ...data,
    };
  }
}

export const customersService = new CustomersService();
