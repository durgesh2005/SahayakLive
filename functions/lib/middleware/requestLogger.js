"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLogger = void 0;
const requestLogger = (req, res, next) => {
    var _a;
    const startTime = Date.now();
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.uid;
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
    res.end = function (chunk, encoding) {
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
exports.requestLogger = requestLogger;
// Hash user ID for logging (no PII)
function hashUserId(userId) {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(userId).digest('hex').substring(0, 8);
}
//# sourceMappingURL=requestLogger.js.map