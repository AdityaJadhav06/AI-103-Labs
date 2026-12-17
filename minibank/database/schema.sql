SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `fintech_tenant` (
  `tenant_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_code` varchar(50) NOT NULL,
  `tenant_name` varchar(200) NOT NULL,
  `legal_name` varchar(250) DEFAULT NULL,
  `industry` varchar(100) DEFAULT NULL,
  `website` varchar(250) DEFAULT NULL,
  `email` varchar(200) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `subscription_plan` varchar(100) DEFAULT NULL,
  `subscription_start` date DEFAULT NULL,
  `subscription_end` date DEFAULT NULL,
  `status` enum('Active','Inactive','Suspended','Pending') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  `updated_date` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `tenant_kind` enum('Internal','External') DEFAULT 'External',
  `oauth_domain` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`tenant_id`),
  UNIQUE KEY `tenant_code` (`tenant_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_organization` (
  `organization_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL,
  `organization_code` varchar(50) DEFAULT NULL,
  `organization_name` varchar(200) DEFAULT NULL,
  `gst_number` varchar(30) DEFAULT NULL,
  `pan_number` varchar(30) DEFAULT NULL,
  `cin_number` varchar(30) DEFAULT NULL,
  `address1` varchar(200) DEFAULT NULL,
  `address2` varchar(200) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `pincode` varchar(20) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`organization_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_organization_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_branch` (
  `branch_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `organization_id` bigint(20) DEFAULT NULL,
  `branch_code` varchar(30) DEFAULT NULL,
  `branch_name` varchar(200) DEFAULT NULL,
  `ifsc_code` varchar(20) DEFAULT NULL,
  `address` varchar(300) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`branch_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `organization_id` (`organization_id`),
  CONSTRAINT `fintech_branch_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_branch_ibfk_2` FOREIGN KEY (`organization_id`) REFERENCES `fintech_organization` (`organization_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_user` (
  `user_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `organization_id` bigint(20) DEFAULT NULL,
  `branch_id` bigint(20) DEFAULT NULL,
  `employee_no` varchar(50) DEFAULT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `email` varchar(200) DEFAULT NULL,
  `mobile` varchar(30) DEFAULT NULL,
  `password_hash` text DEFAULT NULL,
  `aadhaar_number` varchar(30) DEFAULT NULL,
  `pan_number` varchar(30) DEFAULT NULL,
  `status` enum('Active','Locked','Disabled') DEFAULT 'Active',
  `last_login` datetime DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  `mfa_secret` varchar(100) DEFAULT NULL,
  `mfa_enabled` tinyint(1) DEFAULT 0,
  `role_label` varchar(100) DEFAULT NULL,
  `bank_name` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `flag_emoji` varchar(20) DEFAULT NULL,
  `auth_provider` enum('password','google','microsoft') DEFAULT 'password',
  `oauth_subject_id` varchar(255) DEFAULT NULL,
  `is_internal` smallint(6) DEFAULT 0,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  KEY `tenant_id` (`tenant_id`),
  KEY `organization_id` (`organization_id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `fintech_user_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_user_ibfk_2` FOREIGN KEY (`organization_id`) REFERENCES `fintech_organization` (`organization_id`),
  CONSTRAINT `fintech_user_ibfk_3` FOREIGN KEY (`branch_id`) REFERENCES `fintech_branch` (`branch_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_role` (
  `role_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `role_name` varchar(100) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`role_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_role_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_user_role` (
  `user_role_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) DEFAULT NULL,
  `role_id` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`user_role_id`),
  KEY `user_id` (`user_id`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `fintech_user_role_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `fintech_user` (`user_id`),
  CONSTRAINT `fintech_user_role_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `fintech_role` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_customer` (
  status enum('Active','Disabled') NOT NULL DEFAULT 'Active',
  `customer_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_no` varchar(50) DEFAULT NULL,
  `customer_type` enum('Individual','Corporate') DEFAULT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `middle_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `company_name` varchar(250) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `mobile` varchar(30) DEFAULT NULL,
  `email` varchar(200) DEFAULT NULL,
  `aadhaar_number` varchar(30) DEFAULT NULL,
  `pan_number` varchar(30) DEFAULT NULL,
  `occupation` varchar(100) DEFAULT NULL,
  `annual_income` decimal(18,2) DEFAULT NULL,
  `kyc_status` enum('Pending','Verified','Rejected') DEFAULT NULL,
  `risk_rating` varchar(20) DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`customer_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_customer_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_customer_address` (
  `address_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `customer_id` bigint(20) DEFAULT NULL,
  `address_type` enum('Home','Office','Communication') DEFAULT NULL,
  `address1` varchar(250) DEFAULT NULL,
  `address2` varchar(250) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `postal_code` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`address_id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `fintech_customer_address_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_customer_document` (
  `document_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `customer_id` bigint(20) DEFAULT NULL,
  `document_type` varchar(100) DEFAULT NULL,
  `document_number` varchar(100) DEFAULT NULL,
  `blob_url` varchar(500) DEFAULT NULL,
  `verified` tinyint(1) DEFAULT 0,
  `uploaded_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`document_id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `fintech_customer_document_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_account_type` (
  `account_type_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL,
  `account_code` varchar(20) NOT NULL,
  `account_name` varchar(100) NOT NULL,
  `minimum_balance` decimal(18,2) DEFAULT 0.00,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `overdraft_allowed` tinyint(1) DEFAULT 0,
  `overdraft_limit` decimal(18,2) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`account_type_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_account_type_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_account` (
  `account_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL,
  `customer_id` bigint(20) NOT NULL,
  `branch_id` bigint(20) NOT NULL,
  `account_type_id` bigint(20) NOT NULL,
  `account_number` varchar(30) NOT NULL,
  `account_name` varchar(200) DEFAULT NULL,
  `iban` varchar(60) DEFAULT NULL,
  `currency_code` varchar(10) DEFAULT 'INR',
  `available_balance` decimal(18,2) DEFAULT 0.00,
  `ledger_balance` decimal(18,2) DEFAULT 0.00,
  `account_status` enum('Pending','Active','Frozen','Closed') DEFAULT 'Pending',
  `opened_date` date DEFAULT NULL,
  `closed_date` date DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  `account_category` enum('NOSTRO','VOSTRO','OPERATING','RESERVE') DEFAULT 'NOSTRO',
  PRIMARY KEY (`account_id`),
  UNIQUE KEY `account_number` (`account_number`),
  KEY `tenant_id` (`tenant_id`),
  KEY `customer_id` (`customer_id`),
  KEY `branch_id` (`branch_id`),
  KEY `account_type_id` (`account_type_id`),
  CONSTRAINT `fintech_account_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_account_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_account_ibfk_3` FOREIGN KEY (`branch_id`) REFERENCES `fintech_branch` (`branch_id`),
  CONSTRAINT `fintech_account_ibfk_4` FOREIGN KEY (`account_type_id`) REFERENCES `fintech_account_type` (`account_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_account_limit` (
  `limit_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `account_id` bigint(20) DEFAULT NULL,
  `daily_atm_limit` decimal(18,2) DEFAULT NULL,
  `daily_pos_limit` decimal(18,2) DEFAULT NULL,
  `daily_upi_limit` decimal(18,2) DEFAULT NULL,
  `daily_transfer_limit` decimal(18,2) DEFAULT NULL,
  `modified_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`limit_id`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `fintech_account_limit_ibfk_1` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_account_nominee` (
  `nominee_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `account_id` bigint(20) DEFAULT NULL,
  `nominee_name` varchar(200) DEFAULT NULL,
  `relationship` varchar(100) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `mobile` varchar(30) DEFAULT NULL,
  `percentage_share` decimal(5,2) DEFAULT NULL,
  PRIMARY KEY (`nominee_id`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `fintech_account_nominee_ibfk_1` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_transaction` (
  `transaction_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `account_id` bigint(20) DEFAULT NULL,
  `reference_number` varchar(100) DEFAULT NULL,
  `transaction_type` enum('Credit','Debit') DEFAULT NULL,
  `channel` enum('Branch','ATM','UPI','IMPS','NEFT','RTGS','Internet','Mobile') DEFAULT NULL,
  `amount` decimal(18,2) DEFAULT NULL,
  `balance_after` decimal(18,2) DEFAULT NULL,
  `narration` varchar(500) DEFAULT NULL,
  `transaction_date` datetime DEFAULT NULL,
  `transaction_status` enum('Pending','Success','Failed','Reversed') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  `sender_name` varchar(200) DEFAULT NULL,
  `receiver_name` varchar(200) DEFAULT NULL,
  `currency` varchar(10) DEFAULT 'USD',
  `route` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`transaction_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `fintech_transaction_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_transaction_ibfk_2` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_beneficiary` (
  `beneficiary_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `nickname` varchar(100) DEFAULT NULL,
  `beneficiary_name` varchar(200) DEFAULT NULL,
  `account_number` varchar(40) DEFAULT NULL,
  `ifsc_code` varchar(20) DEFAULT NULL,
  `bank_name` varchar(150) DEFAULT NULL,
  `branch_name` varchar(150) DEFAULT NULL,
  `mobile` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `verified` tinyint(1) DEFAULT 0,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`beneficiary_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `customer_id` (`customer_id`),
  CONSTRAINT `fintech_beneficiary_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_beneficiary_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_fund_transfer` (
  `transfer_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `from_account` bigint(20) DEFAULT NULL,
  `beneficiary_id` bigint(20) DEFAULT NULL,
  `transfer_mode` enum('UPI','IMPS','NEFT','RTGS','Internal') DEFAULT NULL,
  `amount` decimal(18,2) DEFAULT NULL,
  `remarks` varchar(500) DEFAULT NULL,
  `status` enum('Pending','Success','Failed','Cancelled') DEFAULT NULL,
  `transfer_date` datetime DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`transfer_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `from_account` (`from_account`),
  KEY `beneficiary_id` (`beneficiary_id`),
  CONSTRAINT `fintech_fund_transfer_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_fund_transfer_ibfk_2` FOREIGN KEY (`from_account`) REFERENCES `fintech_account` (`account_id`),
  CONSTRAINT `fintech_fund_transfer_ibfk_3` FOREIGN KEY (`beneficiary_id`) REFERENCES `fintech_beneficiary` (`beneficiary_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_card` (
  `card_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `account_id` bigint(20) DEFAULT NULL,
  `card_number` varchar(30) DEFAULT NULL,
  `card_type` enum('Debit','Credit','Prepaid') DEFAULT NULL,
  `card_network` enum('Visa','Master','RuPay','Amex') DEFAULT NULL,
  `expiry_month` int(11) DEFAULT NULL,
  `expiry_year` int(11) DEFAULT NULL,
  `cvv_hash` varchar(200) DEFAULT NULL,
  `daily_limit` decimal(18,2) DEFAULT NULL,
  `international_enabled` tinyint(1) DEFAULT 0,
  `contactless_enabled` tinyint(1) DEFAULT 1,
  `status` enum('Active','Blocked','Expired') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`card_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `fintech_card_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_card_ibfk_2` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_card_transaction` (
  `card_transaction_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `card_id` bigint(20) DEFAULT NULL,
  `merchant_name` varchar(250) DEFAULT NULL,
  `merchant_category` varchar(100) DEFAULT NULL,
  `terminal_id` varchar(100) DEFAULT NULL,
  `transaction_amount` decimal(18,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT NULL,
  `transaction_date` datetime DEFAULT NULL,
  `authorization_code` varchar(50) DEFAULT NULL,
  `status` enum('Approved','Declined','Reversed') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`card_transaction_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `card_id` (`card_id`),
  CONSTRAINT `fintech_card_transaction_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_card_transaction_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `fintech_card` (`card_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_deposit_product` (
  `deposit_product_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL,
  `product_code` varchar(30) DEFAULT NULL,
  `product_name` varchar(100) DEFAULT NULL,
  `deposit_type` enum('Fixed','Recurring') DEFAULT NULL,
  `currency_code` varchar(10) DEFAULT 'INR',
  `minimum_amount` decimal(18,2) DEFAULT NULL,
  `maximum_amount` decimal(18,2) DEFAULT NULL,
  `minimum_tenure_months` int(11) DEFAULT NULL,
  `maximum_tenure_months` int(11) DEFAULT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `senior_citizen_extra` decimal(5,2) DEFAULT NULL,
  `premature_penalty` decimal(5,2) DEFAULT NULL,
  `tax_deducted` tinyint(1) DEFAULT 1,
  `auto_renewal_allowed` tinyint(1) DEFAULT 1,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`deposit_product_id`),
  UNIQUE KEY `product_code` (`product_code`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_deposit_product_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_deposit_account` (
  `deposit_account_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `account_id` bigint(20) DEFAULT NULL,
  `deposit_product_id` bigint(20) DEFAULT NULL,
  `deposit_number` varchar(30) DEFAULT NULL,
  `deposit_type` enum('FD','RD') DEFAULT NULL,
  `principal_amount` decimal(18,2) DEFAULT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `tenure_months` int(11) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `maturity_date` date DEFAULT NULL,
  `maturity_amount` decimal(18,2) DEFAULT NULL,
  `maturity_instruction` enum('CreditSavings','RenewPrincipal','RenewPrincipalInterest') DEFAULT NULL,
  `status` enum('Pending','Active','Closed','Premature') DEFAULT 'Pending',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`deposit_account_id`),
  UNIQUE KEY `deposit_number` (`deposit_number`),
  KEY `tenant_id` (`tenant_id`),
  KEY `customer_id` (`customer_id`),
  KEY `account_id` (`account_id`),
  KEY `deposit_product_id` (`deposit_product_id`),
  CONSTRAINT `fintech_deposit_account_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_deposit_account_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_deposit_account_ibfk_3` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`),
  CONSTRAINT `fintech_deposit_account_ibfk_4` FOREIGN KEY (`deposit_product_id`) REFERENCES `fintech_deposit_product` (`deposit_product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_loan_product` (
  `loan_product_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL,
  `product_code` varchar(30) DEFAULT NULL,
  `product_name` varchar(100) DEFAULT NULL,
  `loan_category` enum('Home','Personal','Vehicle','Education','Business','Gold','Mortgage') DEFAULT NULL,
  `minimum_amount` decimal(18,2) DEFAULT NULL,
  `maximum_amount` decimal(18,2) DEFAULT NULL,
  `minimum_tenure` int(11) DEFAULT NULL,
  `maximum_tenure` int(11) DEFAULT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `processing_fee` decimal(5,2) DEFAULT NULL,
  `penalty_rate` decimal(5,2) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`loan_product_id`),
  UNIQUE KEY `product_code` (`product_code`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_loan_product_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_loan_application` (
  `application_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `loan_product_id` bigint(20) DEFAULT NULL,
  `requested_amount` decimal(18,2) DEFAULT NULL,
  `tenure_months` int(11) DEFAULT NULL,
  `purpose` varchar(500) DEFAULT NULL,
  `application_date` date DEFAULT NULL,
  `application_status` enum('Draft','Submitted','UnderReview','Approved','Rejected','Disbursed') DEFAULT 'Draft',
  `assigned_to` bigint(20) DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `borrower_name` varchar(200) DEFAULT NULL,
  `facility_type` varchar(100) DEFAULT NULL,
  `credit_rating` varchar(20) DEFAULT NULL,
  `country` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`application_id`),
  KEY `tenant_id` (`tenant_id`),
  KEY `customer_id` (`customer_id`),
  KEY `loan_product_id` (`loan_product_id`),
  KEY `assigned_to` (`assigned_to`),
  CONSTRAINT `fintech_loan_application_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_loan_application_ibfk_2` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_loan_application_ibfk_3` FOREIGN KEY (`loan_product_id`) REFERENCES `fintech_loan_product` (`loan_product_id`),
  CONSTRAINT `fintech_loan_application_ibfk_4` FOREIGN KEY (`assigned_to`) REFERENCES `fintech_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_loan` (
  `loan_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `application_id` bigint(20) DEFAULT NULL,
  `loan_number` varchar(40) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `account_id` bigint(20) DEFAULT NULL,
  `sanctioned_amount` decimal(18,2) DEFAULT NULL,
  `disbursed_amount` decimal(18,2) DEFAULT NULL,
  `outstanding_amount` decimal(18,2) DEFAULT NULL,
  `interest_rate` decimal(5,2) DEFAULT NULL,
  `tenure_months` int(11) DEFAULT NULL,
  `emi_amount` decimal(18,2) DEFAULT NULL,
  `disbursement_date` date DEFAULT NULL,
  `maturity_date` date DEFAULT NULL,
  `loan_status` enum('Active','Closed','NPA','WrittenOff') DEFAULT NULL,
  `borrower_name` varchar(200) DEFAULT NULL,
  `facility_type` varchar(100) DEFAULT NULL,
  `credit_rating` varchar(20) DEFAULT NULL,
  `country` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`loan_id`),
  UNIQUE KEY `loan_number` (`loan_number`),
  KEY `tenant_id` (`tenant_id`),
  KEY `application_id` (`application_id`),
  KEY `customer_id` (`customer_id`),
  KEY `account_id` (`account_id`),
  CONSTRAINT `fintech_loan_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`),
  CONSTRAINT `fintech_loan_ibfk_2` FOREIGN KEY (`application_id`) REFERENCES `fintech_loan_application` (`application_id`),
  CONSTRAINT `fintech_loan_ibfk_3` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_loan_ibfk_4` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_emi_schedule` (
  `emi_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `loan_id` bigint(20) DEFAULT NULL,
  `installment_no` int(11) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `opening_balance` decimal(18,2) DEFAULT NULL,
  `principal_amount` decimal(18,2) DEFAULT NULL,
  `interest_amount` decimal(18,2) DEFAULT NULL,
  `emi_amount` decimal(18,2) DEFAULT NULL,
  `closing_balance` decimal(18,2) DEFAULT NULL,
  `payment_status` enum('Pending','Paid','Overdue') DEFAULT 'Pending',
  `payment_date` date DEFAULT NULL,
  PRIMARY KEY (`emi_id`),
  KEY `loan_id` (`loan_id`),
  CONSTRAINT `fintech_emi_schedule_ibfk_1` FOREIGN KEY (`loan_id`) REFERENCES `fintech_loan` (`loan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_loan_payment` (
  `payment_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `loan_id` bigint(20) DEFAULT NULL,
  `emi_id` bigint(20) DEFAULT NULL,
  `payment_mode` enum('UPI','NEFT','IMPS','Cash','Cheque','AutoDebit') DEFAULT NULL,
  `payment_amount` decimal(18,2) DEFAULT NULL,
  `principal_paid` decimal(18,2) DEFAULT NULL,
  `interest_paid` decimal(18,2) DEFAULT NULL,
  `penalty_paid` decimal(18,2) DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL,
  `reference_number` varchar(100) DEFAULT NULL,
  `status` enum('Success','Pending','Failed') DEFAULT NULL,
  PRIMARY KEY (`payment_id`),
  KEY `loan_id` (`loan_id`),
  KEY `emi_id` (`emi_id`),
  CONSTRAINT `fintech_loan_payment_ibfk_1` FOREIGN KEY (`loan_id`) REFERENCES `fintech_loan` (`loan_id`),
  CONSTRAINT `fintech_loan_payment_ibfk_2` FOREIGN KEY (`emi_id`) REFERENCES `fintech_emi_schedule` (`emi_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_wallet` (
  `wallet_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `wallet_number` varchar(40) DEFAULT NULL,
  `wallet_type` enum('Customer','Merchant','Corporate') DEFAULT NULL,
  `balance` decimal(18,2) DEFAULT 0.00,
  `status` enum('Active','Blocked','Closed') DEFAULT 'Active',
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`wallet_id`),
  UNIQUE KEY `wallet_number` (`wallet_number`),
  KEY `customer_id` (`customer_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_wallet_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_wallet_ibfk_2` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_gl_account_type` (
  `account_type_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `account_type_name` varchar(50) DEFAULT NULL,
  `account_category` enum('Asset','Liability','Equity','Income','Expense') DEFAULT NULL,
  PRIMARY KEY (`account_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_gl_account` (
  `gl_account_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `account_type_id` bigint(20) DEFAULT NULL,
  `account_code` varchar(30) DEFAULT NULL,
  `account_name` varchar(200) DEFAULT NULL,
  `parent_account_id` bigint(20) DEFAULT NULL,
  `normal_balance` enum('Debit','Credit') DEFAULT NULL,
  `currency_code` varchar(10) DEFAULT 'INR',
  `status` enum('Active','Inactive') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`gl_account_id`),
  UNIQUE KEY `account_code` (`account_code`),
  KEY `account_type_id` (`account_type_id`),
  KEY `parent_account_id` (`parent_account_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_gl_account_ibfk_1` FOREIGN KEY (`account_type_id`) REFERENCES `fintech_gl_account_type` (`account_type_id`),
  CONSTRAINT `fintech_gl_account_ibfk_2` FOREIGN KEY (`parent_account_id`) REFERENCES `fintech_gl_account` (`gl_account_id`),
  CONSTRAINT `fintech_gl_account_ibfk_3` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_journal` (
  `journal_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `journal_number` varchar(50) DEFAULT NULL,
  `journal_type` enum('Manual','Payment','Receipt','Adjustment','Accrual','Depreciation','Closing') DEFAULT NULL,
  `transaction_date` date DEFAULT NULL,
  `narration` varchar(500) DEFAULT NULL,
  `created_by` bigint(20) DEFAULT NULL,
  `approved_by` bigint(20) DEFAULT NULL,
  `status` enum('Draft','Approved','Posted','Cancelled') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`journal_id`),
  UNIQUE KEY `journal_number` (`journal_number`),
  KEY `created_by` (`created_by`),
  KEY `approved_by` (`approved_by`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_journal_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `fintech_user` (`user_id`),
  CONSTRAINT `fintech_journal_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `fintech_user` (`user_id`),
  CONSTRAINT `fintech_journal_ibfk_3` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_cost_center` (
  `cost_center_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `cost_center_code` varchar(30) DEFAULT NULL,
  `cost_center_name` varchar(200) DEFAULT NULL,
  `manager_name` varchar(150) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT NULL,
  PRIMARY KEY (`cost_center_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_cost_center_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_journal_entry` (
  `journal_entry_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `journal_id` bigint(20) DEFAULT NULL,
  `gl_account_id` bigint(20) DEFAULT NULL,
  `cost_center_id` bigint(20) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `debit_amount` decimal(18,2) DEFAULT 0.00,
  `credit_amount` decimal(18,2) DEFAULT 0.00,
  `reference_module` varchar(100) DEFAULT NULL,
  `reference_id` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`journal_entry_id`),
  KEY `journal_id` (`journal_id`),
  KEY `gl_account_id` (`gl_account_id`),
  KEY `cost_center_id` (`cost_center_id`),
  CONSTRAINT `fintech_journal_entry_ibfk_1` FOREIGN KEY (`journal_id`) REFERENCES `fintech_journal` (`journal_id`),
  CONSTRAINT `fintech_journal_entry_ibfk_2` FOREIGN KEY (`gl_account_id`) REFERENCES `fintech_gl_account` (`gl_account_id`),
  CONSTRAINT `fintech_journal_entry_ibfk_3` FOREIGN KEY (`cost_center_id`) REFERENCES `fintech_cost_center` (`cost_center_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_fx_rate` (
  `rate_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT 1,
  `pair` varchar(20) NOT NULL,
  `rate` decimal(12,4) NOT NULL,
  `change_amount` varchar(20) DEFAULT '+0.0000',
  `change_pct` varchar(20) DEFAULT '+0.00%',
  `is_positive` tinyint(1) DEFAULT 1,
  `updated_date` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`rate_id`),
  UNIQUE KEY `pair_tenant` (`tenant_id`,`pair`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_audit_log` (
  `audit_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `user_id` bigint(20) DEFAULT NULL,
  `module_name` varchar(100) DEFAULT NULL,
  `entity_name` varchar(100) DEFAULT NULL,
  `entity_id` bigint(20) DEFAULT NULL,
  `action` varchar(100) DEFAULT NULL,
  `old_value` longtext DEFAULT NULL,
  `new_value` longtext DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`audit_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `fintech_audit_log_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `fintech_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_notification` (
  `notification_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `user_id` bigint(20) DEFAULT NULL,
  `notification_type` enum('Email','SMS','Push','WhatsApp') DEFAULT NULL,
  `subject` varchar(300) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `status` enum('Pending','Sent','Failed') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`notification_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `fintech_notification_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `fintech_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_compliance_check` (
  `check_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT 1,
  `check_name` varchar(100) NOT NULL,
  `status` enum('pass','flag','failed') DEFAULT 'pass',
  `detail` varchar(255) DEFAULT NULL,
  `checked_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`check_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_payment_order` (
  `payment_order_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) DEFAULT NULL,
  `customer_id` bigint(20) DEFAULT NULL,
  `wallet_id` bigint(20) DEFAULT NULL,
  `account_id` bigint(20) DEFAULT NULL,
  `payment_reference` varchar(100) DEFAULT NULL,
  `payment_channel` enum('UPI','Wallet','Card','NetBanking','IMPS','NEFT','RTGS') DEFAULT NULL,
  `payment_type` enum('P2P','P2M','Bill','Recharge') DEFAULT NULL,
  `amount` decimal(18,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT NULL,
  `payment_status` enum('Pending','Processing','Success','Failed','Refunded') DEFAULT NULL,
  `created_date` datetime DEFAULT current_timestamp(),
  `sender_name` varchar(200) DEFAULT NULL,
  `receiver_name` varchar(200) DEFAULT NULL,
  `bic_code` varchar(30) DEFAULT NULL,
  `compliance_status` enum('clear','screening','aml-flag') DEFAULT 'clear',
  `priority` enum('normal','same-day','urgent','instant') DEFAULT 'normal',
  `rail_type` varchar(50) DEFAULT 'SWIFT MT103',
  PRIMARY KEY (`payment_order_id`),
  UNIQUE KEY `payment_reference` (`payment_reference`),
  KEY `customer_id` (`customer_id`),
  KEY `wallet_id` (`wallet_id`),
  KEY `account_id` (`account_id`),
  KEY `tenant_id` (`tenant_id`),
  CONSTRAINT `fintech_payment_order_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `fintech_customer` (`customer_id`),
  CONSTRAINT `fintech_payment_order_ibfk_2` FOREIGN KEY (`wallet_id`) REFERENCES `fintech_wallet` (`wallet_id`),
  CONSTRAINT `fintech_payment_order_ibfk_3` FOREIGN KEY (`account_id`) REFERENCES `fintech_account` (`account_id`),
  CONSTRAINT `fintech_payment_order_ibfk_4` FOREIGN KEY (`tenant_id`) REFERENCES `fintech_tenant` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS `fintech_loan_attachment` (
  `attachment_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) NOT NULL DEFAULT 1,
  `application_id` bigint(20) NOT NULL,
  `customer_id` bigint(20) NOT NULL DEFAULT 1,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_type` varchar(50) NOT NULL,
  `file_size_kb` decimal(10,2) DEFAULT NULL,
  `file_hash` varchar(64) DEFAULT NULL,
  `uploaded_at` datetime NOT NULL DEFAULT current_timestamp(),
  `ai_verdict` enum('Genuine','Suspicious','Fraudulent') DEFAULT NULL,
  `ai_confidence` decimal(5,2) DEFAULT NULL,
  `document_type` varchar(100) DEFAULT NULL,
  `extracted_data` text DEFAULT NULL,
  `fraud_indicators` text DEFAULT NULL,
  `eligibility_status` enum('Eligible','NotEligible','NeedsChanges') DEFAULT NULL,
  `max_eligible_amount` decimal(18,2) DEFAULT NULL,
  `required_changes` text DEFAULT NULL,
  `ai_reasoning` text DEFAULT NULL,
  `ai_model_used` varchar(100) DEFAULT NULL,
  `reviewed_by_human` enum('Pending','Reviewed') NOT NULL DEFAULT 'Pending',
  `analyzed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`attachment_id`),
  KEY `idx_fla_application` (`application_id`),
  KEY `idx_fla_tenant` (`tenant_id`),
  KEY `idx_fla_uploaded_at` (`uploaded_at`),
  CONSTRAINT `fk_fla_application` FOREIGN KEY (`application_id`) REFERENCES `fintech_loan_application` (`application_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
