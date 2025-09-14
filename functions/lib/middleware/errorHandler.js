"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createError = exports.AppError = exports.errorHandler = void 0;
const errorHandler = (error, req, res, next) => {
    console.error('Error occurred:', {
        message: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString(),
    });
    // Default error response
    let statusCode = 500;
    let message = 'Internal Server Error';
    let errorCode = 'INTERNAL_ERROR';
    // Handle specific error types
    if (error.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation Error';
        errorCode = 'VALIDATION_ERROR';
    }
    else if (error.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Unauthorized';
        errorCode = 'UNAUTHORIZED';
    }
    else if (error.name === 'ForbiddenError') {
        statusCode = 403;
        message = 'Forbidden';
        errorCode = 'FORBIDDEN';
    }
    else if (error.name === 'NotFoundError') {
        statusCode = 404;
        message = 'Not Found';
        errorCode = 'NOT_FOUND';
    }
    else if (error.name === 'ConflictError') {
        statusCode = 409;
        message = 'Conflict';
        errorCode = 'CONFLICT';
    }
    else if (error.name === 'RateLimitError') {
        statusCode = 429;
        message = 'Too Many Requests';
        errorCode = 'RATE_LIMIT_EXCEEDED';
    }
    const response = {
        success: false,
        error: errorCode,
        message: message,
    };
    // Include additional error details in development
    if (process.env.NODE_ENV === 'development') {
        response.data = {
            details: error.message,
            stack: error.stack,
        };
    }
    res.status(statusCode).json(response);
};
exports.errorHandler = errorHandler;
class AppError extends Error {
    constructor(message, statusCode = 500, errorCode = 'INTERNAL_ERROR', isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
const createError = (message, statusCode = 500, errorCode = 'INTERNAL_ERROR') => {
    return new AppError(message, statusCode, errorCode);
};
exports.createError = createError;
//# sourceMappingURL=errorHandler.js.map