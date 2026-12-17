-- =========================================================================
-- Migration 001: Schema Enhancements, Customer Auth & Compatibility Layer
-- Safe, idempotent script that does NOT drop or break any existing tables
-- =========================================================================

USE minibank;

CREATE UNIQUE INDEX IF NOT EXISTS uq_customer_login ON fintech_customer (tenant_id, email);

-- 1. Add authentication & PIN support to fintech_customer for Customer Portal
SET @dbname = DATABASE();
SET @tablename = "fintech_customer";

-- Add password_hash if not exists
SET @col = "password_hash";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE `", @tablename, "` ADD COLUMN `password_hash` TEXT DEFAULT NULL AFTER `email`;")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add mfa_secret if not exists
SET @col = "mfa_secret";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE `", @tablename, "` ADD COLUMN `mfa_secret` VARCHAR(100) DEFAULT NULL AFTER `password_hash`;")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add mfa_enabled if not exists
SET @col = "mfa_enabled";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE `", @tablename, "` ADD COLUMN `mfa_enabled` TINYINT(1) DEFAULT 0 AFTER `mfa_secret`;")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add account_pin if not exists
SET @col = "account_pin";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE `", @tablename, "` ADD COLUMN `account_pin` VARCHAR(255) DEFAULT NULL AFTER `mfa_enabled`;")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Add last_login if not exists
SET @col = "last_login";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @col
  ) > 0,
  "SELECT 1",
  CONCAT("ALTER TABLE `", @tablename, "` ADD COLUMN `last_login` DATETIME DEFAULT NULL AFTER `account_pin`;")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 2. Performance Indexes for multi-tenant high-throughput querying
CREATE INDEX IF NOT EXISTS `idx_txn_tenant_account_date` ON `fintech_transaction` (`tenant_id`, `account_id`, `transaction_date`);
CREATE INDEX IF NOT EXISTS `idx_cust_tenant_email` ON `fintech_customer` (`tenant_id`, `email`);
CREATE INDEX IF NOT EXISTS `idx_card_tenant_account` ON `fintech_card` (`tenant_id`, `account_id`);
CREATE INDEX IF NOT EXISTS `idx_loan_tenant_cust` ON `fintech_loan` (`tenant_id`, `customer_id`);
CREATE INDEX IF NOT EXISTS `idx_audit_tenant_date` ON `fintech_audit_log` (`tenant_id`, `created_date`);

-- 3. Compatibility Views for Legacy Stored Procedures
-- These views allow legacy PowerBI / ERP procedures to seamlessly query live fintech data
CREATE OR REPLACE VIEW `finance_transactions` AS
SELECT
    `transaction_id`,
    `tenant_id`,
    `account_id`,
    `reference_number` AS `transaction_reference`,
    `transaction_type`,
    `amount`,
    `transaction_date`,
    `narration` AS `description`
FROM `fintech_transaction`;

CREATE OR REPLACE VIEW `finance_accounts` AS
SELECT
    `account_id`,
    `tenant_id`,
    `account_number`,
    `account_name`,
    `currency_code`,
    `available_balance`,
    `ledger_balance`,
    `account_status` AS `status`,
    `account_category` AS `account_type`
FROM `fintech_account`;

CREATE OR REPLACE VIEW `finance_loans` AS
SELECT
    `loan_id`,
    `tenant_id`,
    `loan_number`,
    `borrower_name` AS `loan_name`,
    `sanctioned_amount` AS `principal_amount`,
    `interest_rate`,
    `disbursement_date` AS `start_date`,
    `maturity_date` AS `end_date`,
    `loan_status` AS `status`
FROM `fintech_loan`;

CREATE OR REPLACE VIEW `finance_loan_payments` AS
SELECT
    `payment_id`,
    `loan_id`,
    `emi_id`,
    `payment_amount` AS `amount_paid`,
    `payment_date`,
    `status`
FROM `fintech_loan_payment`;
