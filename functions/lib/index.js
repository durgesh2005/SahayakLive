"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const https_1 = require("firebase-functions/v2/https");
const v2_1 = require("firebase-functions/v2");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
// Import middleware
const auth_1 = require("./middleware/auth");
const appCheck_1 = require("./middleware/appCheck");
const errorHandler_1 = require("./middleware/errorHandler");
const requestLogger_1 = require("./middleware/requestLogger");
// Import routes
const auth_2 = __importDefault(require("./routes/auth"));
const students_1 = __importDefault(require("./routes/students"));
const tickets_1 = __importDefault(require("./routes/tickets"));
const knowledge_1 = __importDefault(require("./routes/knowledge"));
const chat_1 = __importDefault(require("./routes/chat"));
const ai_chat_1 = __importDefault(require("./routes/ai-chat"));
const voice_1 = __importDefault(require("./routes/voice"));
// Set global options for Cloud Functions
(0, v2_1.setGlobalOptions)({
    maxInstances: 10,
    memory: '256MiB',
    timeoutSeconds: 60,
    region: 'us-central1',
});
const app = (0, express_1.default)();
// Trust proxy for rate limiting
app.set('trust proxy', 1);
// Security middleware
app.use((0, helmet_1.default)({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false,
}));
// CORS configuration with explicit credentials support
const corsOptions = {
    origin: function (origin, callback) {
        // Always allow localhost for development
        const allowedOrigins = [
            'http://localhost:3000',
            'http://localhost:3001',
            'https://sahayak-app.web.app',
            'https://sahayak-app.firebaseapp.com'
        ];
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        }
        else {
            console.log('CORS rejected origin:', origin);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-App-Check-Token', 'X-Requested-With'],
    exposedHeaders: ['Set-Cookie'],
    optionsSuccessStatus: 200,
    preflightContinue: false,
};
app.use((0, cors_1.default)(corsOptions));
// Additional middleware to ensure Access-Control-Allow-Credentials is always set
app.use((req, res, next) => {
    // Set credentials header for all responses using multiple methods
    res.header('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.set('Access-Control-Allow-Credentials', 'true');
    next();
});
// Explicit OPTIONS handler to ensure CORS headers are set
app.options('*', (req, res) => {
    const origin = req.headers.origin;
    const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://sahayak-app.web.app',
        'https://sahayak-app.firebaseapp.com'
    ];
    if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    }
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-App-Check-Token, X-Requested-With');
    res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('Vary', 'Origin, Access-Control-Request-Headers');
    res.status(200).end();
});
// Rate limiting
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // limit each IP to 50 auth requests per windowMs
    message: 'Too many authentication attempts, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);
// Body parsing middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, cookie_parser_1.default)());
// Request logging
app.use(requestLogger_1.requestLogger);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});
// Routes
app.use('/auth', authLimiter, auth_2.default);
app.use('/students', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, students_1.default);
app.use('/tickets', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, tickets_1.default);
app.use('/kb', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, knowledge_1.default);
app.use('/chat', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, chat_1.default);
app.use('/ai-chat', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, ai_chat_1.default);
app.use('/voice', auth_1.authMiddleware, appCheck_1.appCheckMiddleware, voice_1.default);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested resource was not found',
        path: req.originalUrl,
    });
});
// Error handling middleware (must be last)
app.use(errorHandler_1.errorHandler);
// Export the Express app as a Cloud Function
exports.api = (0, https_1.onRequest)({
    cors: true,
    memory: '256MiB',
    timeoutSeconds: 60,
}, app);
//# sourceMappingURL=index.js.map