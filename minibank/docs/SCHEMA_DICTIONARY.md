# MiniBank schema reference

Base tables before the authentication migration. See [DDL](../database/schema.sql) for constraints and indexes.

## fintech_tenant

tenant_id, tenant_code, tenant_name, legal_name, industry, website, email, phone, subscription_plan, subscription_start, subscription_end, status, created_date, updated_date, tenant_kind, oauth_domain

## fintech_organization

organization_id, tenant_id, organization_code, organization_name, gst_number, pan_number, cin_number, address1, address2, city, state, country, pincode, status, created_date

## fintech_branch

branch_id, tenant_id, organization_id, branch_code, branch_name, ifsc_code, address, city, state, status, created_date

## fintech_user

user_id, tenant_id, organization_id, branch_id, employee_no, first_name, last_name, email, mobile, password_hash, aadhaar_number, pan_number, status, last_login, created_date, mfa_secret, mfa_enabled, role_label, bank_name, country, flag_emoji, auth_provider, oauth_subject_id

## fintech_role

role_id, tenant_id, role_name, description, created_date

## fintech_user_role

user_role_id, user_id, role_id

## fintech_customer

status, customer_id, tenant_id, customer_no, customer_type, first_name, middle_name, last_name, company_name, dob, gender, mobile, email, aadhaar_number, pan_number, occupation, annual_income, kyc_status, risk_rating, created_date

## fintech_customer_address

address_id, customer_id, address_type, address1, address2, city, state, country, postal_code

## fintech_customer_document

document_id, customer_id, document_type, document_number, blob_url, verified, uploaded_date

## fintech_account_type

account_type_id, tenant_id, account_code, account_name, minimum_balance, interest_rate, overdraft_allowed, overdraft_limit, status, created_date

## fintech_account

account_id, tenant_id, customer_id, branch_id, account_type_id, account_number, account_name, iban, currency_code, available_balance, ledger_balance, account_status, opened_date, closed_date, created_date, account_category

## fintech_account_limit

limit_id, account_id, daily_atm_limit, daily_pos_limit, daily_upi_limit, daily_transfer_limit, modified_date

## fintech_account_nominee

nominee_id, account_id, nominee_name, relationship, dob, mobile, percentage_share

## fintech_transaction

transaction_id, tenant_id, account_id, reference_number, transaction_type, channel, amount, balance_after, narration, transaction_date, transaction_status, created_date, sender_name, receiver_name, currency, route

## fintech_beneficiary

beneficiary_id, tenant_id, customer_id, nickname, beneficiary_name, account_number, ifsc_code, bank_name, branch_name, mobile, email, verified, created_date

## fintech_fund_transfer

transfer_id, tenant_id, from_account, beneficiary_id, transfer_mode, amount, remarks, status, transfer_date, created_date

## fintech_card

card_id, tenant_id, account_id, card_number, card_type, card_network, expiry_month, expiry_year, cvv_hash, daily_limit, international_enabled, contactless_enabled, status, created_date

## fintech_card_transaction

card_transaction_id, tenant_id, card_id, merchant_name, merchant_category, terminal_id, transaction_amount, currency, transaction_date, authorization_code, status, created_date

## fintech_deposit_product

deposit_product_id, tenant_id, product_code, product_name, deposit_type, currency_code, minimum_amount, maximum_amount, minimum_tenure_months, maximum_tenure_months, interest_rate, senior_citizen_extra, premature_penalty, tax_deducted, auto_renewal_allowed, status, created_date

## fintech_deposit_account

deposit_account_id, tenant_id, customer_id, account_id, deposit_product_id, deposit_number, deposit_type, principal_amount, interest_rate, tenure_months, start_date, maturity_date, maturity_amount, maturity_instruction, status, created_date

## fintech_loan_product

loan_product_id, tenant_id, product_code, product_name, loan_category, minimum_amount, maximum_amount, minimum_tenure, maximum_tenure, interest_rate, processing_fee, penalty_rate, status, created_date

## fintech_loan_application

application_id, tenant_id, customer_id, loan_product_id, requested_amount, tenure_months, purpose, application_date, application_status, assigned_to, remarks, borrower_name, facility_type, credit_rating, country

## fintech_loan

loan_id, tenant_id, application_id, loan_number, customer_id, account_id, sanctioned_amount, disbursed_amount, outstanding_amount, interest_rate, tenure_months, emi_amount, disbursement_date, maturity_date, loan_status, borrower_name, facility_type, credit_rating, country

## fintech_emi_schedule

emi_id, loan_id, installment_no, due_date, opening_balance, principal_amount, interest_amount, emi_amount, closing_balance, payment_status, payment_date

## fintech_loan_payment

payment_id, loan_id, emi_id, payment_mode, payment_amount, principal_paid, interest_paid, penalty_paid, payment_date, reference_number, status

## fintech_wallet

wallet_id, tenant_id, customer_id, wallet_number, wallet_type, balance, status, created_date

## fintech_gl_account_type

account_type_id, account_type_name, account_category

## fintech_gl_account

gl_account_id, tenant_id, account_type_id, account_code, account_name, parent_account_id, normal_balance, currency_code, status, created_date

## fintech_journal

journal_id, tenant_id, journal_number, journal_type, transaction_date, narration, created_by, approved_by, status, created_date

## fintech_cost_center

cost_center_id, tenant_id, cost_center_code, cost_center_name, manager_name, status

## fintech_journal_entry

journal_entry_id, journal_id, gl_account_id, cost_center_id, description, debit_amount, credit_amount, reference_module, reference_id

## fintech_fx_rate

rate_id, tenant_id, pair, rate, change_amount, change_pct, is_positive, updated_date

## fintech_audit_log

audit_id, tenant_id, user_id, module_name, entity_name, entity_id, action, old_value, new_value, ip_address, created_date

## fintech_notification

notification_id, tenant_id, user_id, notification_type, subject, message, status, created_date

## fintech_compliance_check

check_id, tenant_id, check_name, status, detail, checked_at

## fintech_payment_order

payment_order_id, tenant_id, customer_id, wallet_id, account_id, payment_reference, payment_channel, payment_type, amount, currency, payment_status, created_date, sender_name, receiver_name, bic_code, compliance_status, priority, rail_type

## fintech_loan_attachment

attachment_id, tenant_id, application_id, customer_id, file_name, file_path, file_type, file_size_kb, file_hash, uploaded_at, ai_verdict, ai_confidence, document_type, extracted_data, fraud_indicators, eligibility_status, max_eligible_amount, required_changes, ai_reasoning, ai_model_used, reviewed_by_human, analyzed_at
