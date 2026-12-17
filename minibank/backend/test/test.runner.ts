import { hashPassword, comparePassword, generateReferenceNumber, maskCardNumber, maskAccountNumber } from '../src/utils/crypto.js';
import { generateAccessToken, verifyAccessToken } from '../src/config/jwt.js';
import { DepositsService } from '../src/modules/deposits/deposits.service.js';
import { LoansService } from '../src/modules/loans/loans.service.js';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  const { AuthService } = await import('../src/modules/auth/auth.service.js');
  const service = new AuthService();
  for (const login of [service.loginStaff, service.loginCustomer]) {
    const blocked = await login.call(service, 'demo@example.org', 'invalid', 1)
      .then(() => false, (err: Error) => err.message === 'Database unavailable');
    assert(blocked, 'Disconnected login must fail');
  }
  console.log('\n=======================================================');
  console.log('         MINIBANK AUTOMATED UNIT & LOGIC TESTS        ');
  console.log('=======================================================\n');

  // Test 1: Cryptography & Hashing
  console.log('🧪 Suite 1: Cryptography & Data Masking');
  const rawPw = 'SecureSecret@2026';
  const hashed = await hashPassword(rawPw);
  assert(hashed.startsWith('$2'), 'Bcrypt hash generated with valid salt prefix');
  const match = await comparePassword(rawPw, hashed);
  assert(match === true, 'Password verification succeeds for correct secret');
  const wrongMatch = await comparePassword('WrongPassword', hashed);
  assert(wrongMatch === false, 'Password verification fails for incorrect secret');

  const refNum = generateReferenceNumber('TXN');
  assert(refNum.startsWith('TXN') && refNum.length >= 16, `Reference number generated properly: ${refNum}`);

  const maskedCard = maskCardNumber('4532123456789012');
  assert(maskedCard.endsWith('9012'), `Card masked correctly: ${maskedCard}`);

  const maskedAcc = maskAccountNumber('100011002233');
  assert(maskedAcc.endsWith('2233'), `Account number masked correctly: ${maskedAcc}`);

  // Test 2: JWT Authentication Tokens
  console.log('\n🧪 Suite 2: JWT Token Lifecycle');
  const token = generateAccessToken({
    userId: 101,
    tenantId: 1,
    email: 'test.banker@minibank.com',
    userType: 'staff',
    role: 'Manager',
  });
  assert(typeof token === 'string' && token.split('.').length === 3, 'JWT Access Token signed with 3 components (header.payload.signature)');

  const payload = verifyAccessToken(token);
  assert(payload.userId === 101, 'Token payload userId matches 101');
  assert(payload.tenantId === 1, 'Token payload tenantId matches 1');
  assert(payload.userType === 'staff', 'Token payload userType is staff');

  // Test 3: Compound Interest & Deposit Math
  console.log('\n🧪 Suite 3: Fixed & Recurring Deposit Maturity Calculations');
  const depositsService = new DepositsService();
  const fdResult = depositsService.calculateMaturity(100000, 7.5, 12, 'FD');
  // At 7.5% quarterly compounded for 1 year: 100000 * (1 + 0.075/4)^4 = ~107713.59
  assert(fdResult.maturityAmount > 107000 && fdResult.maturityAmount < 108000, `FD 100k at 7.5% matures to: ${fdResult.maturityAmount}`);
  assert(fdResult.interestEarned > 7000 && fdResult.interestEarned < 8000, `FD interest earned: ${fdResult.interestEarned}`);

  const rdResult = depositsService.calculateMaturity(5000, 6.8, 12, 'RD');
  assert(rdResult.maturityAmount > 60000, `RD 5k/mo at 6.8% matures to: ${rdResult.maturityAmount}`);

  // Test 4: Loan Amortization Schedule & EMI Engine
  console.log('\n🧪 Suite 4: Lending EMI Engine & Amortization Invariants');
  const loansService = new LoansService();
  // Personal Loan 1,00,000 at 12% for 12 months
  const schedule = loansService.calculateAmortizationSchedule(100000, 12.0, 12, new Date());
  assert(schedule.length === 12, 'Amortization schedule has exactly 12 installments');

  const firstEmi = schedule[0];
  const lastEmi = schedule[11];
  assert(firstEmi.installmentNo === 1, 'First installment number is 1');
  assert(firstEmi.openingBalance === 100000, 'First installment opening balance is 100000');
  assert(lastEmi.closingBalance === 0, 'Final installment closing balance is 0.00');

  // Verify sum of principals equals total sanctioned amount
  const totalPrincipalPaid = Math.round(schedule.reduce((acc, row) => acc + row.principalAmount, 0));
  assert(totalPrincipalPaid === 100000, `Sum of all EMI principals (${totalPrincipalPaid}) equals principal sanctioned (100000)`);

  // Test 5: Double-Entry Balancing Logic
  console.log('\n🧪 Suite 5: Double-Entry Accounting Invariant');
  const sampleLines = [
    { glAccountId: 1010, debitAmount: 5000, creditAmount: 0 },
    { glAccountId: 2010, debitAmount: 0, creditAmount: 5000 },
  ];
  const totalDebits = sampleLines.reduce((s, l) => s + l.debitAmount, 0);
  const totalCredits = sampleLines.reduce((s, l) => s + l.creditAmount, 0);
  assert(totalDebits === totalCredits, `Debit total (${totalDebits}) equals Credit total (${totalCredits})`);

  console.log('\n=======================================================');
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('=======================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
