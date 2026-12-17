export interface User {
  user_id: number;
  tenant_id: number;
  username: string;
  email: string;
  full_name: string;
  user_type: 'SuperAdmin' | 'Staff' | 'Customer';
  roles: string[];
}

export interface Customer {
  customer_id: number;
  tenant_id: number;
  customer_no: string;
  customer_type: string;
  first_name: string;
  last_name?: string;
  email: string;
  mobile: string;
  kyc_status: 'Pending' | 'Approved' | 'Rejected' | 'UnderReview';
  status: string;
}

export interface Account {
  account_id: number;
  tenant_id: number;
  customer_id: number;
  account_number: string;
  account_category: 'Savings' | 'Current' | 'FD' | 'RD' | 'Loan';
  currency_code: string;
  current_balance: number;
  available_balance: number;
  status: 'Active' | 'Dormant' | 'Frozen' | 'Closed';
  created_date?: string;
}

export interface Transaction {
  transaction_id: number;
  tenant_id: number;
  account_id: number;
  reference_number: string;
  transaction_type: 'Credit' | 'Debit';
  channel: string;
  amount: number;
  balance_after: number;
  currency: string;
  narration: string;
  transaction_status: 'Pending' | 'Success' | 'Failed' | 'Reversed';
  transaction_date: string;
  route?: string;
  sender_name?: string;
  receiver_name?: string;
  account_number?: string;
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
  international_enabled: boolean;
  contactless_enabled: boolean;
  status: 'Active' | 'Blocked' | 'Expired';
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
  status: string;
}

export interface DepositAccount {
  deposit_account_id: number;
  tenant_id: number;
  customer_id: number;
  account_id: number;
  deposit_number: string;
  deposit_type: 'FD' | 'RD';
  product_name?: string;
  principal_amount: number;
  interest_rate: number;
  tenure_months: number;
  start_date: string;
  maturity_date: string;
  maturity_amount: number;
  maturity_instruction: string;
  status: 'Pending' | 'Active' | 'Closed' | 'Premature';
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
  status: string;
}

export interface LoanApplication {
  application_id: number;
  tenant_id: number;
  customer_id: number;
  loan_product_id: number;
  product_name?: string;
  requested_amount: number;
  tenure_months: number;
  purpose: string;
  application_date: string;
  application_status: 'Draft' | 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Disbursed';
  borrower_name?: string;
  facility_type?: string;
  ai_verdict?: 'Genuine' | 'Suspicious' | 'Fraudulent';
  ai_confidence?: number;
}

export interface Loan {
  loan_id: number;
  tenant_id: number;
  loan_number: string;
  customer_id: number;
  account_id: number;
  sanctioned_amount: number;
  disbursed_amount: number;
  outstanding_amount: number;
  interest_rate: number;
  tenure_months: number;
  emi_amount: number;
  loan_status: 'Active' | 'Closed' | 'NPA' | 'WrittenOff';
}

export interface EMIScheduleItem {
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

export interface FxRate {
  rate_id: number;
  tenant_id: number;
  pair: string;
  rate: number;
  change_amount: string;
  change_pct: string;
  is_positive: boolean;
  updated_date: string;
}

export interface Tenant {
  tenant_id: number;
  tenant_code: string;
  tenant_name: string;
  domain?: string;
  plan_type: string;
  status: 'Active' | 'Suspended' | 'Pending';
}
