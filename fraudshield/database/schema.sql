-- FraudShield AI Enterprise Schema
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE Tenant(
 TenantId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 BankName VARCHAR(200) NOT NULL,
 SubscriptionPlan VARCHAR(50),
 Country VARCHAR(100),
 Status VARCHAR(30),
 CreatedAt TIMESTAMP DEFAULT now()
);

CREATE TABLE Users(
 UserId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 FirstName VARCHAR(100),
 LastName VARCHAR(100),
 Email VARCHAR(200) UNIQUE,
 PasswordHash TEXT,
 Role VARCHAR(50),
 Status VARCHAR(30)
);

CREATE TABLE Customers(
 CustomerId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 CustomerNumber VARCHAR(30),
 FullName VARCHAR(200),
 PAN VARCHAR(20),
 Aadhaar VARCHAR(20),
 KYCStatus VARCHAR(30),
 RiskCategory VARCHAR(30)
);

CREATE TABLE Accounts(
 AccountId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 CustomerId UUID NOT NULL REFERENCES Customers(CustomerId),
 AccountNumber VARCHAR(30),
 AccountType VARCHAR(30),
 Balance NUMERIC(18,2),
 Status VARCHAR(20)
);

CREATE TABLE Cards(
 CardId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 CustomerId UUID NOT NULL REFERENCES Customers(CustomerId),
 CardType VARCHAR(20),
 CardToken TEXT,
 Last4Digits CHAR(4),
 ExpiryMonth INT,
 ExpiryYear INT,
 Status VARCHAR(20)
);

CREATE TABLE Merchants(
 MerchantId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 MerchantName VARCHAR(200),
 MCC VARCHAR(10),
 Country VARCHAR(80),
 RiskScore NUMERIC(5,2)
);

CREATE TABLE Devices(
 DeviceId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 CustomerId UUID NOT NULL REFERENCES Customers(CustomerId),
 DeviceFingerprint TEXT,
 OS VARCHAR(80),
 Browser VARCHAR(80),
 Trusted BOOLEAN
);

CREATE TABLE Transactions(
 TransactionId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID NOT NULL REFERENCES Tenant(TenantId),
 CustomerId UUID NOT NULL REFERENCES Customers(CustomerId),
 AccountId UUID REFERENCES Accounts(AccountId),
 CardId UUID REFERENCES Cards(CardId),
 MerchantId UUID REFERENCES Merchants(MerchantId),
 DeviceId UUID REFERENCES Devices(DeviceId),
 Amount NUMERIC(18,2),
 Currency VARCHAR(10),
 TransactionType VARCHAR(30),
 Latitude DECIMAL(10,6),
 Longitude DECIMAL(10,6),
 IPAddress VARCHAR(100),
 PaymentChannel VARCHAR(30),
 TransactionTime TIMESTAMP DEFAULT now(),
 Status VARCHAR(30)
);

CREATE TABLE FraudEvaluations(
 EvaluationId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TransactionId UUID REFERENCES Transactions(TransactionId),
 AgentName VARCHAR(100),
 RiskScore NUMERIC(5,2),
 Confidence NUMERIC(5,2),
 Reason TEXT,
 PromptVersion VARCHAR(20),
 LatencyMs INT,
 ModelName VARCHAR(100),
 CreatedAt TIMESTAMP DEFAULT now()
);

CREATE TABLE FraudDecision(
 DecisionId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TransactionId UUID REFERENCES Transactions(TransactionId),
 FinalRiskScore NUMERIC(5,2),
 Decision VARCHAR(30),
 Explainability TEXT,
 CreatedAt TIMESTAMP DEFAULT now()
);

CREATE TABLE FraudCase(
 CaseId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TransactionId UUID REFERENCES Transactions(TransactionId),
 AssignedTo UUID REFERENCES Users(UserId),
 Priority VARCHAR(20),
 Status VARCHAR(30),
 Resolution TEXT
);

CREATE TABLE Notifications(
 NotificationId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 CustomerId UUID REFERENCES Customers(CustomerId),
 Type VARCHAR(50),
 Subject VARCHAR(255),
 Message TEXT,
 DeliveryStatus VARCHAR(30),
 SentAt TIMESTAMP
);

CREATE TABLE AuditLogs(
 AuditId UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 TenantId UUID REFERENCES Tenant(TenantId),
 UserId UUID REFERENCES Users(UserId),
 Action VARCHAR(200),
 EntityName VARCHAR(100),
 EntityId UUID,
 OldValue JSONB,
 NewValue JSONB,
 IPAddress VARCHAR(100),
 CreatedAt TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_tx_tenant_time ON Transactions(TenantId,TransactionTime);
CREATE INDEX idx_tx_customer ON Transactions(CustomerId);
CREATE INDEX idx_eval_tx ON FraudEvaluations(TransactionId);
CREATE INDEX idx_decision_score ON FraudDecision(FinalRiskScore);
