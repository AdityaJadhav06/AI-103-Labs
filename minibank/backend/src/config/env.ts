import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000').transform((v) => parseInt(v, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: z.string().default('3306').transform((v) => parseInt(v, 10)),
  DB_USER: z.string().default('fintech_user'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('minibank'),
  DB_CONNECTION_LIMIT: z.string().default('20').transform((v) => parseInt(v, 10)),

  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('1h'),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ENCRYPTION_KEY: z.string().min(32),

  SMTP_HOST: z.string().optional().default('smtp.mailtrap.io'),
  SMTP_PORT: z.string().default('2525').transform((v) => parseInt(v, 10)),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASSWORD: z.string().optional().default(''),
  SMTP_FROM: z.string().default('no-reply@minibank.com'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

if (new Set([parsed.data.JWT_SECRET, parsed.data.JWT_REFRESH_SECRET, parsed.data.ENCRYPTION_KEY]).size !== 3) {
  throw new Error('Use three different secret keys');
}
export const env = parsed.data;
