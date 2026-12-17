import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { checkDbConnection } from './config/database.js';
import { resolveTenant } from './middleware/tenant.middleware.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

// Import module routers
import authRoutes from './modules/auth/auth.routes.js';
import tenantsRoutes from './modules/tenants/tenants.routes.js';
import customersRoutes from './modules/customers/customers.routes.js';
import accountsRoutes from './modules/accounts/accounts.routes.js';
import transactionsRoutes from './modules/transactions/transactions.routes.js';
import cardsRoutes from './modules/cards/cards.routes.js';
import loansRoutes from './modules/loans/loans.routes.js';
import depositsRoutes from './modules/deposits/deposits.routes.js';
import walletRoutes from './modules/wallet/wallet.routes.js';
import glRoutes from './modules/general-ledger/gl.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';

export function createApp(): Express {
  const app = express();

  // Security & Utility Middlewares
  app.use(helmet({ contentSecurityPolicy: false })); // Allow Swagger / Docs inline styles
  app.use(cors({
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-api-key'],
  }));
  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request Logging
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.http(`${req.method} ${req.originalUrl} [${res.statusCode}] - ${duration}ms`);
    });
    next();
  });

  // Global Rate Limiting
  app.use(apiRateLimiter);

  // Health Check Endpoint
  app.get('/health', async (req: Request, res: Response) => {
    const dbConnected = await checkDbConnection();
    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? 'healthy' : 'unavailable',
      service: 'MiniBank Core Banking API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: dbConnected ? 'connected' : 'disconnected',
      environment: env.NODE_ENV,
    });
  });

  // API Documentation HTML UI
  app.get('/api/docs', (req: Request, res: Response) => {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>MiniBank API Documentation</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/tailwindcss/2.2.19/tailwind.min.css">
        <style>body { background-color: #0f172a; color: #f8fafc; font-family: ui-sans-serif, system-ui; }</style>
      </head>
      <body class="p-8 max-w-6xl mx-auto">
        <div class="flex items-center justify-between border-b border-gray-700 pb-6 mb-8">
          <div>
            <h1 class="text-3xl font-extrabold text-blue-400">MiniBank Core Banking API v1</h1>
            <p class="text-gray-400 mt-1">Multi-Tenant High-Availability Digital Banking Engine</p>
          </div>
          <div class="text-right">
            <span class="inline-block px-3 py-1 bg-green-900 text-green-300 rounded-full text-xs font-semibold">Production Ready</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div class="bg-gray-800 p-5 rounded-lg border border-gray-700">
            <h2 class="text-lg font-bold text-white mb-2">Required Headers</h2>
            <ul class="text-sm space-y-1 text-gray-300 font-mono">
              <li><strong class="text-blue-300">Authorization:</strong> Bearer &lt;jwt_access_token&gt;</li>
              <li><strong class="text-blue-300">x-tenant-id:</strong> 1 (or custom tenant ID / subdomain)</li>
              <li><strong class="text-blue-300">Content-Type:</strong> application/json</li>
            </ul>
          </div>
          <div class="bg-gray-800 p-5 rounded-lg border border-gray-700">
            <h2 class="text-lg font-bold text-white mb-2">System Specs</h2>
            <ul class="text-sm space-y-1 text-gray-300">
              <li>• Base URL: <code class="text-yellow-300">/api/v1/</code></li>
              <li>• Database: 37-table MariaDB / MySQL enterprise schema</li>
              <li>• ACID Safety: Pessimistic Row Locking (<code class="text-yellow-300">SELECT ... FOR UPDATE</code>)</li>
              <li>• WebSocket: Real-time event notifications via Socket.IO</li>
            </ul>
          </div>
        </div>

        <h2 class="text-xl font-bold mb-4 text-gray-200">API Endpoint Modules</h2>
        <div class="space-y-4">
          ${[
            { path: '/api/v1/auth', desc: 'Authentication & Session (Staff, Customer login, Registration, Refresh Token, MFA)' },
            { path: '/api/v1/tenants', desc: 'Multi-Tenant Management, Branches, Subscriptions & System Config' },
            { path: '/api/v1/customers', desc: 'Customer KYC, Profiles, Document Verification, Address Master' },
            { path: '/api/v1/accounts', desc: 'Core Accounts, Balances, Daily Limits, Account Freezing, Nominees' },
            { path: '/api/v1/transactions', desc: 'ACID Money Movement, Internal/UPI/IMPS/NEFT/RTGS Transfers, Cash Window' },
            { path: '/api/v1/cards', desc: 'Virtual & Physical Cards, CVV Hashing, Freezing, Daily Limit Controls' },
            { path: '/api/v1/loans', desc: 'Loan Products, Credit Underwriting, Disbursal, Amortization Schedules & EMI Payments' },
            { path: '/api/v1/deposits', desc: 'Fixed Deposits (FD) & Recurring Deposits (RD), Quarterly Compounding, Premature Liquidation' },
            { path: '/api/v1/wallet', desc: 'Stored-Value Digital Wallets, Instant P2P Micro-Transfers & Account Recharge' },
            { path: '/api/v1/gl', desc: 'Double-Entry General Ledger, Chart of Accounts, Balanced Trial Balance Engine' },
            { path: '/api/v1/reports', desc: 'Executive Dashboards, PDF Bank Statement Generation (PDFKit) & Excel Export' },
            { path: '/api/v1/admin', desc: 'Real-Time FX Exchange Rates, AML Sanctions Screening & Immutable Audit Logs' },
          ].map(m => `
            <div class="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors">
              <div class="flex items-center justify-between">
                <span class="font-mono text-sm font-semibold text-blue-400">${m.path}</span>
                <span class="text-xs text-gray-400">Active</span>
              </div>
              <p class="text-sm text-gray-300 mt-1">${m.desc}</p>
            </div>
          `).join('')}
        </div>
      </body>
      </html>
    `);
  });

  // Mount API v1 Routers with Tenant Context Resolution
  const apiV1 = express.Router();
  apiV1.use(resolveTenant);

  apiV1.use('/auth', authRoutes);
  apiV1.use('/tenants', tenantsRoutes);
  apiV1.use('/customers', customersRoutes);
  apiV1.use('/accounts', accountsRoutes);
  apiV1.use('/transactions', transactionsRoutes);
  apiV1.use('/cards', cardsRoutes);
  apiV1.use('/loans', loansRoutes);
  apiV1.use('/deposits', depositsRoutes);
  apiV1.use('/wallet', walletRoutes);
  apiV1.use('/gl', glRoutes);
  apiV1.use('/reports', reportsRoutes);
  apiV1.use('/admin', adminRoutes);

  app.use('/api/v1', apiV1);

  // Global Error Handling Middleware
  app.use(errorHandler);

  return app;
}
