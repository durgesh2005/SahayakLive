"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireOwnerOrRole = exports.requireRole = exports.authMiddleware = void 0;
const auth_1 = require("firebase-admin/auth");
const authMiddleware = async (req, res, next) => {
    var _a;
    try {
        const authHeader = req.headers.authorization;
        const sessionCookie = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.session;
        let idToken;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            idToken = authHeader.split('Bearer ')[1];
        }
        else if (sessionCookie) {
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
        const decodedToken = await (0, auth_1.getAuth)().verifyIdToken(idToken);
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
    }
    catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            error: 'Unauthorized',
            message: 'Invalid authentication token',
        });
    }
    return;
};
exports.authMiddleware = authMiddleware;
const requireRole = (roles) => {
    return (req, res, next) => {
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
exports.requireRole = requireRole;
const requireOwnerOrRole = (roles) => {
    return (req, res, next) => {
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
exports.requireOwnerOrRole = requireOwnerOrRole;
//# sourceMappingURL=auth.js.map