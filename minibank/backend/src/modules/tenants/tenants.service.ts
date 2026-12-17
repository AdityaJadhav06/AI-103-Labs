import { query, getIsDatabaseConnected } from '../../config/database.js';
import { Tenant, Branch } from '../../types/entities.js';

export class TenantsService {
  async getAllTenants() {
    if (!getIsDatabaseConnected()) {
      return [
        {
          tenant_id: 1,
          tenant_code: 'GLOBALBANK',
          tenant_name: 'GlobalBank HQ',
          legal_name: 'GlobalBank International Corp',
          industry: 'Banking & Financial Services',
          status: 'Active',
          tenant_kind: 'Internal',
          branches_count: 6,
          customers_count: 7,
          accounts_count: 10,
        },
        {
          tenant_id: 2,
          tenant_code: 'SBank',
          tenant_name: 'Sbank IN',
          legal_name: 'Shantanu Bank',
          industry: 'Banking & Financial Services',
          status: 'Active',
          tenant_kind: 'External',
          branches_count: 2,
          customers_count: 0,
          accounts_count: 0,
        },
        {
          tenant_id: 5,
          tenant_code: 'JPMORGAN',
          tenant_name: 'JPMorgan Chase & Co.',
          legal_name: 'JPMorgan Chase Bank, N.A.',
          industry: 'Investment Banking',
          status: 'Active',
          tenant_kind: 'External',
          branches_count: 0,
          customers_count: 0,
          accounts_count: 2,
        },
      ];
    }

    const rows = await query<any[]>(
      `SELECT t.*,
        (SELECT COUNT(*) FROM fintech_branch b WHERE b.tenant_id = t.tenant_id) AS branches_count,
        (SELECT COUNT(*) FROM fintech_customer c WHERE c.tenant_id = t.tenant_id) AS customers_count,
        (SELECT COUNT(*) FROM fintech_account a WHERE a.tenant_id = t.tenant_id) AS accounts_count,
        (SELECT COALESCE(SUM(a.available_balance), 0) FROM fintech_account a WHERE a.tenant_id = t.tenant_id) AS total_deposits
       FROM fintech_tenant t
       ORDER BY t.tenant_id ASC`
    );

    return rows;
  }

  async getTenantById(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return {
        tenant_id: tenantId,
        tenant_code: `BANK-${tenantId}`,
        tenant_name: `Bank Tenant ${tenantId}`,
        status: 'Active',
      };
    }

    const rows = await query<any[]>(
      'SELECT * FROM fintech_tenant WHERE tenant_id = ? LIMIT 1',
      [tenantId]
    );

    if (!rows || rows.length === 0) {
      throw new Error(`Tenant with ID ${tenantId} not found`);
    }

    return rows[0];
  }

  async createTenant(data: Partial<Tenant>) {
    if (!getIsDatabaseConnected()) {
      return { tenant_id: 99, ...data };
    }

    const result: any = await query(
      `INSERT INTO fintech_tenant
       (tenant_code, tenant_name, legal_name, industry, website, email, phone, subscription_plan, status, tenant_kind, oauth_domain, created_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        data.tenant_code,
        data.tenant_name,
        data.legal_name || null,
        data.industry || 'Commercial Banking',
        data.website || null,
        data.email || null,
        data.phone || null,
        data.subscription_plan || 'Enterprise Tier',
        data.status || 'Active',
        data.tenant_kind || 'External',
        data.oauth_domain || null,
      ]
    );

    return {
      tenant_id: result.insertId,
      ...data,
    };
  }

  async updateTenant(tenantId: number, data: Partial<Tenant>) {
    if (!getIsDatabaseConnected()) {
      return { tenant_id: tenantId, ...data };
    }

    await query(
      `UPDATE fintech_tenant
       SET tenant_name = COALESCE(?, tenant_name),
           legal_name = COALESCE(?, legal_name),
           industry = COALESCE(?, industry),
           website = COALESCE(?, website),
           email = COALESCE(?, email),
           phone = COALESCE(?, phone),
           subscription_plan = COALESCE(?, subscription_plan),
           status = COALESCE(?, status),
           updated_date = NOW()
       WHERE tenant_id = ?`,
      [
        data.tenant_name || null,
        data.legal_name || null,
        data.industry || null,
        data.website || null,
        data.email || null,
        data.phone || null,
        data.subscription_plan || null,
        data.status || null,
        tenantId,
      ]
    );

    return this.getTenantById(tenantId);
  }

  async getTenantBranches(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        { branch_id: 1, tenant_id: tenantId, branch_code: 'BR-01', branch_name: 'Main HQ', ifsc_code: 'GBIN001', city: 'Singapore' },
      ];
    }

    return await query<any[]>(
      'SELECT * FROM fintech_branch WHERE tenant_id = ? ORDER BY branch_id ASC',
      [tenantId]
    );
  }
}

export const tenantsService = new TenantsService();
