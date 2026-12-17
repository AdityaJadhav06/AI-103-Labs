export interface Tenant {
  tenant_id: number;
  tenant_code: string;
  tenant_name: string;
  legal_name?: string | null;
  industry?: string | null;
  website?: string | null;
  email?: string | null;
  phone?: string | null;
  subscription_plan?: string | null;
  subscription_start?: string | null;
  subscription_end?: string | null;
  status: 'Active' | 'Inactive' | 'Suspended' | 'Pending';
  created_date?: string;
  updated_date?: string;
  tenant_kind: 'Internal' | 'External';
  oauth_domain?: string | null;
}

export interface Branch {
  branch_id: number;
  tenant_id: number;
  organization_id: number;
  branch_code: string;
  branch_name: string;
  ifsc_code: string;
  address: string;
  city: string;
  state: string;
  status: 'Active' | 'Inactive';
  created_date?: string;
}

export interface User {
  user_id: number;
  tenant_id: number | null;
  organization_id?: number | null;
  branch_id?: number | null;
  employee_no?: string | null;
  first_name: string;
  last_name: string;
  email: string;
  mobile?: string | null;
  password_hash?: string | null;
  aadhaar_number?: string | null;
  pan_number?: string | null;
  status: 'Active' | 'Locked' | 'Disabled';
  last_login?: string | null;
  created_date?: string;
  mfa_secret?: string | null;
  mfa_enabled?: number | boolean;
  role_label?: string | null;
  bank_name?: string | null;
  country?: string | null;
  flag_emoji?: string | null;
  auth_provider?: 'password' | 'google' | 'microsoft';
  is_internal?: number | boolean;
}

export interface Customer {
  status: 'Active' | 'Disabled';
  customer_id: number;
  tenant_id: number;
  customer_no: string;
  customer_type: 'Individual' | 'Corporate';
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  company_name?: string | null;
  dob?: string | null;
  gender?: string | null;
  mobile?: string | null;
  email?: string | null;
  password_hash?: string | null;
  account_pin?: string | null;
  mfa_secret?: string | null;
  mfa_enabled?: number | boolean;
  aadhaar_number?: string | null;
  pan_number?: string | null;
  occupation?: string | null;
  annual_income?: number | null;
  kyc_status: 'Pending' | 'Verified' | 'Rejected';
  risk_rating?: string | null;
  created_date?: string;
}

export interface AccountType {
  account_type_id: number;
  tenant_id: number;
  account_code: string;
  account_name: string;
  minimum_balance: number;
  interest_rate: number;
  overdraft_allowed: number | boolean;
  overdraft_limit: number;
  status: 'Active' | 'Inactive';
}

export interface Account {
  account_id: number;
  tenant_id: number;
  customer_id: number;
  branch_id: number;
  account_type_id: number;
  account_number: string;
  account_name?: string | null;
  iban?: string | null;
  currency_code: string;
  available_balance: number;
  ledger_balance: number;
  account_status: 'Pending' | 'Active' | 'Frozen' | 'Closed';
  opened_date?: string | null;
  closed_date?: string | null;
  created_date?: string;
  account_category: 'NOSTRO' | 'VOSTRO' | 'OPERATING' | 'RESERVE';
}

export interface Transaction {
  transaction_id: number;
  tenant_id: number;
  account_id: number;
  reference_number: string;
  transaction_type: 'Credit' | 'Debit';
  channel: 'Branch' | 'ATM' | 'UPI' | 'IMPS' | 'NEFT' | 'RTGS' | 'Internet' | 'Mobile';
  amount: number;
  balance_after: number;
  narration?: string | null;
  transaction_date: string;
  transaction_status: 'Pending' | 'Success' | 'Failed' | 'Reversed';
  created_date?: string;
  sender_name?: string | null;
  receiver_name?: string | null;
  currency: string;
  route?: string | null;
}

export interface Card {
  card_id: number;
  tenant_id: number;
  account_id: number;
  card_number: string;
  card_type: 'Debit' | 'Credit' | 'Prepaid';
  card_network: 'Visa' | 'Master' | 'RuPay' | 'Amex';
  expiry_month: number;
  expiry_year: number;
  cvv_hash?: string;
  daily_limit: number;
  international_enabled: boolean | number;
  contactless_enabled: boolean | number;
  status: 'Active' | 'Blocked' | 'Expired';
  created_date?: string;
}

export interface LoanProduct {
  loan_product_id: number;
  tenant_id: number;
  product_code: string;
  product_name: string;
  loan_category: 'Home' | 'Personal' | 'Vehicle' | 'Education' | 'Business' | 'Gold' | 'Mortgage';
  minimum_amount: number;
  maximum_amount: number;
  minimum_tenure: number;
  maximum_tenure: number;
  interest_rate: number;
  processing_fee: number;
  penalty_rate: number;
  status: 'Active' | 'Inactive';
}

export interface LoanApplication {
  application_id: number;
  tenant_id: number;
  customer_id: number;
  loan_product_id?: number | null;
  requested_amount: number;
  tenure_months: number;
  purpose?: string | null;
  application_date?: string | null;
  application_status: 'Draft' | 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Disbursed';
  assigned_to?: number | null;
  remarks?: string | null;
  borrower_name?: string | null;
  facility_type?: string | null;
  credit_rating?: string | null;
  country?: string | null;
}

export interface Loan {
  loan_id: number;
  tenant_id: number;
  application_id?: number | null;
  loan_number: string;
  customer_id: number;
  account_id: number;
  sanctioned_amount: number;
  disbursed_amount: number;
  outstanding_amount: number;
  interest_rate: number;
  tenure_months: number;
  emi_amount: number;
  disbursement_date?: string | null;
  maturity_date?: string | null;
  loan_status: 'Active' | 'Closed' | 'NPA' | 'WrittenOff';
  borrower_name?: string | null;
  facility_type?: string | null;
  credit_rating?: string | null;
  country?: string | null;
}

export interface EMISchedule {
  emi_id: number;
  loan_id: number;
  installment_no: number;
  due_date: string;
  opening_balance: number;
  principal_amount: number;
  interest_amount: number;
  emi_amount: number;
  closing_balance: number;
  payment_status: 'Pending' | 'Paid' | 'Overdue';
  payment_date?: string | null;
}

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
  status: 'Active' | 'Inactive';
}

export interface DepositAccount {
  deposit_account_id: number;
  tenant_id: number;
  customer_id: number;
  account_id: number;
  deposit_product_id: number;
  deposit_number: string;
  deposit_type: 'FD' | 'RD';
  principal_amount: number;
  interest_rate: number;
  tenure_months: number;
  start_date: string;
  maturity_date: string;
  maturity_amount: number;
  maturity_instruction: 'CreditSavings' | 'RenewPrincipal' | 'RenewPrincipalInterest';
  status: 'Pending' | 'Active' | 'Closed' | 'Premature';
}

export interface Wallet {
  wallet_id: number;
  tenant_id: number;
  customer_id: number;
  wallet_number: string;
  wallet_type: 'Customer' | 'Merchant' | 'Corporate';
  balance: number;
  status: 'Active' | 'Blocked' | 'Closed';
}

export interface Beneficiary {
  beneficiary_id: number;
  tenant_id: number;
  customer_id: number;
  nickname?: string;
  beneficiary_name: string;
  account_number: string;
  ifsc_code?: string;
  bank_name?: string;
  branch_name?: string;
  mobile?: string;
  email?: string;
  verified: boolean | number;
}

export interface FXRate {
  rate_id: number;
  tenant_id: number;
  pair: string;
  rate: number;
  change_amount?: string;
  change_pct?: string;
  is_positive: boolean | number;
  updated_date?: string;
}

export interface AuditLog {
  audit_id: number;
  tenant_id: number;
  user_id?: number | null;
  module_name: string;
  entity_name: string;
  entity_id?: number | null;
  action: string;
  old_value?: string | null;
  new_value?: string | null;
  ip_address?: string | null;
  created_date?: string;
}
