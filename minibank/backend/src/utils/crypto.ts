import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainText, salt);
}

export async function comparePassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export function maskAccountNumber(accNo: string): string {
  if (!accNo || accNo.length < 4) return '****';
  const lastFour = accNo.slice(-4);
  return `${'*'.repeat(Math.max(0, accNo.length - 4))}${lastFour}`;
}

export function maskCardNumber(cardNo: string): string {
  if (!cardNo || cardNo.length < 4) return '**** **** **** ****';
  const lastFour = cardNo.replace(/\D/g, '').slice(-4);
  return `**** **** **** ${lastFour}`;
}

export function generateReferenceNumber(prefix = 'TXN'): string {
  const dateStr = Date.now().toString(36).toUpperCase();
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${dateStr}-${randomStr}`;
}

export function generateCardCVV(): string {
  return Math.floor(100 + Math.random() * 900).toString();
}

export function generateRandomPin(digits = 4): string {
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
}
