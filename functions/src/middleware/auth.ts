import { Response, NextFunction } from 'express';
import { getAuth } from 'firebase-admin/auth';
import { AuthenticatedRequest } from '../types';

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const sessionCookie = req.cookies?.session;

    let idToken: string | undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      idToken = authHeader.split('Bearer ')[1];
    } else if (sessionCookie) {
      idToken = sessionCookie;
    }

    if (!idToken) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'No authentication token provided',
      });
    }

    // Verify the ID token
    const decodedToken = await getAuth().verifyIdToken(idToken);
    
    // Check if token is not expired
    if (decodedToken.exp * 1000 < Date.now()) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Token has expired',
      });
    }

    // Attach user info to request
    req.user = decodedToken;
    req.roles = decodedToken.role ? [decodedToken.role] : ['student'];

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid authentication token',
    });
  }
  return;
};

export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    const userRoles = req.roles || [];
    const hasRequiredRole = roles.some(role => userRoles.includes(role));

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'Insufficient permissions',
      });
    }

    next();
    return;
  };
};

export const requireOwnerOrRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    }

    const userRoles = req.roles || [];
    const hasRequiredRole = roles.some(role => userRoles.includes(role));
    const isOwner = req.params.id === req.user.uid;

    if (!hasRequiredRole && !isOwner) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: 'Access denied: insufficient permissions',
      });
    }

    next();
    return;
  };
};
