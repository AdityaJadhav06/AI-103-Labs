import { query, getIsDatabaseConnected } from '../../config/database.js';

export class AdminService {
  async getFxRates(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        { rate_id: 1, pair: 'USD/INR', rate: 86.4250, change_amount: '+0.1500', change_pct: '+0.17%', is_positive: 1, updated_at: new Date().toISOString() },
        { rate_id: 2, pair: 'EUR/INR', rate: 93.1820, change_amount: '-0.2400', change_pct: '-0.26%', is_positive: 0, updated_at: new Date().toISOString() },
        { rate_id: 3, pair: 'GBP/INR', rate: 110.8450, change_amount: '+0.4200', change_pct: '+0.38%', is_positive: 1, updated_at: new Date().toISOString() },
        { rate_id: 4, pair: 'AED/INR', rate: 23.5300, change_amount: '+0.0100', change_pct: '+0.04%', is_positive: 1, updated_at: new Date().toISOString() },
        { rate_id: 5, pair: 'SGD/INR', rate: 64.9200, change_amount: '-0.0800', change_pct: '-0.12%', is_positive: 0, updated_at: new Date().toISOString() },
      ];
    }

    return query(
      `SELECT * FROM fintech_fx_rate WHERE tenant_id = ? OR tenant_id = 1 ORDER BY pair ASC`,
      [tenantId]
    );
  }

  async updateFxRate(tenantId: number, rateId: number, newRate: number) {
    if (!getIsDatabaseConnected()) {
      return {
        rateId,
        pair: 'USD/INR',
        rate: newRate,
        changeAmount: '+0.1500',
        changePct: '+0.17%',
        isPositive: true,
      };
    }

    const existing: any = await query(
      `SELECT * FROM fintech_fx_rate WHERE rate_id = ? AND (tenant_id = ? OR tenant_id = 1)`,
      [rateId, tenantId]
    );
    if (!existing.length) throw new Error('FX rate pair not found');

    const current = existing[0];
    const oldRate = Number(current.rate);
    const diff = newRate - oldRate;
    const diffPct = oldRate > 0 ? (diff / oldRate) * 100 : 0;
    const isPositive = diff >= 0 ? 1 : 0;
    const changeAmount = `${diff >= 0 ? '+' : ''}${diff.toFixed(4)}`;
    const changePct = `${diff >= 0 ? '+' : ''}${diffPct.toFixed(2)}%`;

    await query(
      `UPDATE fintech_fx_rate
       SET rate = ?, change_amount = ?, change_pct = ?, is_positive = ?
       WHERE rate_id = ?`,
      [newRate, changeAmount, changePct, isPositive, rateId]
    );

    return {
      rateId,
      pair: current.pair,
      rate: newRate,
      changeAmount,
      changePct,
      isPositive: Boolean(isPositive),
    };
  }

  async getComplianceChecks(tenantId: number) {
    if (!getIsDatabaseConnected()) {
      return [
        { check_id: 1, check_name: 'OFAC SDN Sanctions Sweep', status: 'pass', detail: '0 matches against 48,291 active entities', checked_at: new Date().toISOString() },
        { check_id: 2, check_name: 'EU Consolidated Sanctions List', status: 'pass', detail: 'Full clearance across customer base', checked_at: new Date().toISOString() },
        { check_id: 3, check_name: 'PEP High-Net-Worth Identification', status: 'flag', detail: '2 prospective retail customers require Tier-3 verification', checked_at: new Date().toISOString() },
        { check_id: 4, check_name: 'FATF High-Risk Jurisdictions', status: 'pass', detail: 'No correspondent routing through blacklisted zones', checked_at: new Date().toISOString() },
      ];
    }

    return query(
      `SELECT * FROM fintech_compliance_check WHERE tenant_id = ? OR tenant_id = 1 ORDER BY checked_at DESC LIMIT 50`,
      [tenantId]
    );
  }

  async runSanctionsScreening(tenantId: number, checkName: string, detail?: string) {
    const isFlagged = detail?.toLowerCase().includes('sanction') || detail?.toLowerCase().includes('embargo');
    const status = isFlagged ? 'flag' : 'pass';

    if (!getIsDatabaseConnected()) {
      return {
        checkId: Math.floor(Math.random() * 1000) + 10,
        checkName,
        status,
        detail: detail || 'Automated AML & Sanction scan passed',
        checkedAt: new Date().toISOString(),
      };
    }

    const result: any = await query(
      `INSERT INTO fintech_compliance_check (tenant_id, check_name, status, detail, checked_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [tenantId, checkName, status, detail || 'Automated AML & Sanction scan passed']
    );

    return {
      checkId: result.insertId,
      checkName,
      status,
      detail: detail || 'Automated AML & Sanction scan passed',
      checkedAt: new Date().toISOString(),
    };
  }

  async getAuditLogs(tenantId: number, limit = 100, offset = 0) {
    if (!getIsDatabaseConnected()) {
      return [
        {
          log_id: 1,
          tenant_id: tenantId,
          module: 'Auth',
          action: 'STAFF_LOGIN',
          details: 'Staff member authenticated via MFA',
          ip_address: '127.0.0.1',
          created_date: new Date().toISOString(),
          full_name: 'Super Administrator',
          username: 'superadmin',
          email: 'superadmin@minibank.com',
        },
        {
          log_id: 2,
          tenant_id: tenantId,
          module: 'Accounts',
          action: 'STATUS_CHANGE',
          details: 'Account #100011002233 limits verified',
          ip_address: '127.0.0.1',
          created_date: new Date().toISOString(),
          full_name: 'Apex Bank Admin',
          username: 'admin',
          email: 'admin@minibank.com',
        },
      ];
    }

    return query(
      `SELECT a.*, u.full_name, u.username, u.email
       FROM fintech_audit_log a
       LEFT JOIN fintech_user u ON a.user_id = u.user_id
       WHERE a.tenant_id = ?
       ORDER BY a.created_date DESC
       LIMIT ? OFFSET ?`,
      [tenantId, limit, offset]
    );
  }

  async getSystemMetrics() {
    if (!getIsDatabaseConnected()) {
      return {
        totalTenants: 3,
        totalStaffUsers: 8,
        totalCustomers: 24,
        totalAccounts: 18,
        totalDepositVolume: 483920000.00,
        totalTransactions: 342,
        totalTransactionTurnover: 154200000.00,
      };
    }

    const [tenants]: any = await query(`SELECT COUNT(*) as total_tenants FROM fintech_tenant`);
    const [users]: any = await query(`SELECT COUNT(*) as total_users FROM fintech_user`);
    const [customers]: any = await query(`SELECT COUNT(*) as total_customers FROM fintech_customer`);
    const [accounts]: any = await query(`SELECT COUNT(*) as total_accounts, COALESCE(SUM(current_balance), 0) as total_volume FROM fintech_account`);
    const [transactions]: any = await query(`SELECT COUNT(*) as total_txns, COALESCE(SUM(amount), 0) as txn_turnover FROM fintech_transaction`);

    return {
      totalTenants: Number(tenants?.total_tenants || 0),
      totalStaffUsers: Number(users?.total_users || 0),
      totalCustomers: Number(customers?.total_customers || 0),
      totalAccounts: Number(accounts?.total_accounts || 0),
      totalDepositVolume: Number(accounts?.total_volume || 0),
      totalTransactions: Number(transactions?.total_txns || 0),
      totalTransactionTurnover: Number(transactions?.txn_turnover || 0),
    };
  }
}
