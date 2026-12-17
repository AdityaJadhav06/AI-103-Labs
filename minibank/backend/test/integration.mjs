// Run only against the isolated local Compose lab after seeding it.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const port = Number(process.env.LAB_API_PORT || 5000);
const base = 'http://127.0.0.1:' + port + '/api/v1/';
const staffPassword = process.env.LAB_STAFF_PASSWORD;
assert(staffPassword, 'Set LAB_STAFF_PASSWORD in the current environment for the demo only');

async function request(path, token, body, expected = 200) {
  const response = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? {Authorization: 'Bearer ' + token} : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
    redirect: 'error'
  });
  assert.equal(response.status, expected, path + ' returned ' + response.status);
  const result = await response.json();
  assert.doesNotMatch(JSON.stringify(result), /"(password_hash|mfa_secret|account_pin|aadhaar_number|pan_number)":/);
  return result.data;
}

const staff = await request('auth/login', null, { email: 'staff@example.org', password: staffPassword });
assert.equal(staff.user.role, 'BankAdmin');
const profile = {
  firstName: 'Demo', lastName: 'Learner',
  email: randomBytes(6).toString('hex') + '@example.org', password: randomBytes(16).toString('hex')
};
const registered = await request('auth/register', null, profile, 201);
assert(registered.token);
assert.equal(registered.customer.email, profile.email);
await request('auth/register', null, profile, 409);
const user = await request('auth/customer/login', null, profile);
await request('reports/metrics', user.token, null, 403);
for (const path of ['auth/me','reports/metrics','reports/monthly-volume','customers','loans/applications','gl/trial-balance']) {
  await request(path, staff.token);
}
for (const path of ['auth/me','transactions/my-history','cards/my-cards','wallet/my-wallet','deposits/products','deposits/my-deposits','loans/my-loans']) {
  await request(path, user.token);
}
const accounts = await request('accounts/my-accounts', user.token);
assert.equal(accounts.length, 1);
assert.equal(accounts[0].account_number, registered.account_number);
const statement = await fetch(base + 'reports/statement/pdf/' + accounts[0].account_id, {
  headers: {Authorization: 'Bearer ' + user.token}, redirect: 'error', signal: AbortSignal.timeout(10000)
});
assert.equal(statement.status, 200);
assert.equal(Buffer.from(await statement.arrayBuffer()).subarray(0,5).toString(), '%PDF-');
console.log('PASS registration, identity, duplicate rejection, dashboard routes, access checks and PDF');
