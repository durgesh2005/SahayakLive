import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const userId = (req as AuthenticatedRequest).user?.uid;
  const userHash = userId ? hashUserId(userId) : 'anonymous';

  // Log request start
  console.log({
    type: 'request_start',
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    userHash,
    timestamp: new Date().toISOString(),
  });

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any): any {
    const duration = Date.now() - startTime;
    
    console.log({
      type: 'request_end',
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration,
      userHash,
      timestamp: new Date().toISOString(),
    });

    return originalEnd.call(this, chunk, encoding);
  };

  next();
};

// Hash user ID for logging (no PII)
function hashUserId(userId: string): string {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(userId).digest('hex').substring(0, 8);
}
