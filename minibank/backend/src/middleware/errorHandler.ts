import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { sendError } from '../utils/response.js';
import { env } from '../config/env.js';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  logger.error('Unhandled Error:', {
    message: err.message,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.originalUrl,
    method: req.method,
    tenantId: req.tenantId,
  });

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    sendError(res, 'Validation error: Invalid input parameters', 400, formattedErrors);
    return;
  }

  // Handle MySQL Errors
  if (err.code === 'ER_DUP_ENTRY') {
    sendError(res, 'Duplicate entry: A record with these unique details already exists', 409);
    return;
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    sendError(res, 'Foreign key violation: Referenced parent record does not exist', 400);
    return;
  }

  // Generic 500
  const message = env.NODE_ENV === 'production' ? 'An internal server error occurred' : err.message;
  sendError(res, message, err.statusCode || 500);
}
