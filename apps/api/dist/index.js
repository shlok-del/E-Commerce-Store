"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("./env");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const path_1 = __importDefault(require("path"));
const auth_1 = __importDefault(require("./routes/auth"));
const products_1 = __importDefault(require("./routes/products"));
const cart_1 = __importDefault(require("./routes/cart"));
const orders_1 = __importDefault(require("./routes/orders"));
const admin_1 = __importDefault(require("./routes/admin"));
const errorHandler_1 = require("./middleware/errorHandler");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Rate limiting for auth endpoints to prevent brute-force attacks
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
    message: {
        success: false,
        message: 'Too many auth requests from this IP. Please try again after 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
// 1. Stripe Webhook (MUST be registered before express.json() to get raw buffer body)
app.use('/api/orders/webhook', express_1.default.raw({ type: 'application/json' }));
// 2. Security Headers (Helmet)
app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow serving uploads to other domains
}));
// 3. CORS Configuration
const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';
app.use((0, cors_1.default)({
    origin: frontendUrl,
    credentials: true,
}));
// 4. Parser Middlewares
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cookie_parser_1.default)());
// 5. Static uploads directory serving
app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
// 6. API Route Handlers
app.use('/api/auth', authLimiter, auth_1.default);
app.use('/api/products', products_1.default);
app.use('/api/cart', cart_1.default);
app.use('/api/orders', orders_1.default);
app.use('/api/admin', admin_1.default);
// Base routes
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to the ThireNex API Server',
        status: 'Running',
        documentation: 'See frontend at port 3000'
    });
});
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date() });
});
// 7. Error Handling Middleware (must be registered last)
app.use(errorHandler_1.errorHandler);
// Start server
app.listen(PORT, () => {
    console.log(`Backend server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
