import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { pool, testConnection } from './config/database.js';

const app = createApp();
const server = http.createServer(app);

// Initialize Socket.IO Server for real-time push alerts
export const io = new SocketIOServer(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

import { verifyAccessToken } from './config/jwt.js';
io.use((socket, next) => {
  try {
    socket.data.identity = verifyAccessToken(socket.handshake.auth.token);
    next();
  } catch {
    next(new Error('Sign in required'));
  }
});
io.on('connection', socket => {
  const user = socket.data.identity;
  if (user.userType === 'staff' && user.tenantId) {
    socket.join('tenant_' + user.tenantId);
  } else if (user.userType === 'customer' && user.customerId) {
    socket.join('customer_' + user.tenantId + '_' + user.customerId);
  }
  const delay = user.exp * 1000 - Date.now();
  const timer = setTimeout(() => socket.disconnect(true), Math.max(0, delay));
  socket.on('disconnect', () => clearTimeout(timer));
});

// Helper function to broadcast real-time transaction event
export function broadcastTransactionAlert(tenantId: number, customerId: number, data: any) {
  io.to(`tenant_${tenantId}`).emit('transaction_event', data);
  io.to(`customer_${tenantId}_${customerId}`).emit('account_update', data);
}

// Start Server
const PORT = env.PORT || 5000;
testConnection().then(ready => {
  if (!ready) process.exit(1);
  server.listen(PORT, logStartup);
});
function logStartup() {
  logger.info(`=======================================================`);
  logger.info(`  MiniBank Core Banking Server running on port ${PORT}`);
  logger.info(`  Environment: ${env.NODE_ENV}`);
  logger.info(`  API Docs:    http://localhost:${PORT}/api/docs`);
  logger.info(`  Health:      http://localhost:${PORT}/health`);
  logger.info(`=======================================================`);
}

// Graceful Shutdown
const shutdown = async (signal: string) => {
  logger.info(`${signal} received. Closing HTTP server gracefully...`);
  server.close(async () => {
    logger.info('HTTP server closed.');
    try {
      await pool.end();
      logger.info('Database pool closed.');
    } catch (err) {
      logger.error('Error closing database pool:', err);
    }
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
