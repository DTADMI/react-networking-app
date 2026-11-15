import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
// import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { errorHandler } from './middleware/error.js';
import { ipLimiter, authLimiter } from './middleware/rate.js';
import { responseTimeHeader } from './middleware/responseTime.js';
import { requestLogger } from './middleware/logger.js';
import { metricsMiddleware, metricsHandler } from './metrics.js';
import { languageHeader } from './middleware/lang.js';

import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import postsRoutes from './routes/posts.routes.js';
import followsRoutes from './routes/follows.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import uploadsRoutes from './routes/uploads.routes.js';
import uploadsSignRoutes from './routes/uploads-sign.routes.js';
import flagsRouter from './routes/flags.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import subscriptionsRoutes from './routes/subscriptions.routes.js';

import dotenv from 'dotenv';
import passwordAuthRoutes from "./routes/password-auth.routes.js";
import crypto from 'node:crypto';
import { getFlags } from './flags.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function createServer() {
    const app = express();
    app.set('trust proxy', 1);
    app.disable('x-powered-by');

    // Lightweight latency header
    app.use(responseTimeHeader());
    // Prometheus metrics (request counters + durations)
    app.use(metricsMiddleware());

    // Attach request id for tracing
    app.use((req, res, next) => {
        const rid = req.headers['x-request-id']?.toString() || crypto.randomUUID();
        res.setHeader('x-request-id', rid);
        req.id = rid as string;
        next();
    });

    // Structured JSON request logging (Cloud Run friendly)
    app.use(requestLogger());

    // Security headers
    app.use(helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'same-origin' },
        referrerPolicy: { policy: 'no-referrer' },
        noSniff: true,
        frameguard: { action: 'sameorigin' },
        hidePoweredBy: true,
        hsts: config.isProd ? { maxAge: 31536000, includeSubDomains: true, preload: false } : false,
    }));

    // CSP (report-only controlled by feature flags)
    if (config.isProd) {
        const flags = getFlags();
        const cspOptions = {
            useDefaults: true,
            directives: {
                "default-src": ["'self'"],
                "script-src": ["'self'", "'unsafe-inline'"],
                "style-src": ["'self'", "'unsafe-inline'"],
                "img-src": ["'self'", 'data:', 'blob:'],
                "connect-src": ["'self'", 'wss:', 'ws:'],
                "font-src": ["'self'", 'data:'],
                "frame-ancestors": ["'self'"],
                "report-to": [config.cspReportUri || '/csp-report']
            }
        };
        if (flags.csp_report_only) {
            app.use(helmet.contentSecurityPolicy({ ...cspOptions, reportOnly: true }));
        } else {
            app.use(helmet.contentSecurityPolicy(cspOptions));
        }
        app.post('/csp-report', express.json({ type: 'application/csp-report' }), (req, res) => {
            console.warn('CSP report:', JSON.stringify(req.body));
            res.status(204).end();
        });
    }

    // CORS: same-origin in production; allow only configured origin in dev
    const allowCors = !config.isProd && !!config.frontendOrigin;
    if (allowCors) {
        app.use(cors({
            origin: (origin, cb) => {
                if (!origin) {
                    return cb(null, true);
                }
                if (origin === config.frontendOrigin) {
                    return cb(null, true);
                }
                return cb(new Error('Not allowed by CORS'));
            },
            credentials: true,
        }));
    }

    app.use(cookieParser());
    // Set language headers based on cookie or Accept-Language;
    app.use(languageHeader());
    app.use(express.json({ limit: '1mb' }));
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));
    app.use(compression());
    app.use(rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 120 // limit each IP to 100 requests per windowMs
    }));
    app.set('etag', 'strong');
    // app.use(morgan('combined'));
    app.use(ipLimiter); // global IP limiter for public endpoints

    // API routes
    // For routes that require auth and may be chatty:
    app.use('/api/posts', authLimiter);
    app.use('/api/rooms', authLimiter);

    app.use('/api', authRoutes);             // includes /auth/google, /auth/refresh, /auth/logout
    app.use('/api', passwordAuthRoutes);     // includes /auth/register, /auth/login, /auth/verify-email

    app.get('/healthz', (_req, res) => res.status(200).send('ok'));
    app.get('/readyz', (_req, res) => res.status(200).send('ok'));
    app.get('/metrics', metricsHandler);
    app.use('/api', followsRoutes);
    app.use('/api/flags', flagsRouter);
    app.use('/api/reports', reportsRoutes);
    app.use('/api/subscriptions', subscriptionsRoutes);
    app.use('/api/uploads', uploadsRoutes);
    app.use('/api/uploads', uploadsSignRoutes);

    // For these, we want per-user limiter (ensure requireAuth is applied in routers before heavy handlers)
    app.use('/api/users', authLimiter, usersRoutes);
    app.use('/api/posts', authLimiter, postsRoutes);
    app.use('/api/rooms', authLimiter, messagesRoutes);

    // Serve uploaded files statically with modest caching
    const uploadsStatic = path.resolve(__dirname, 'uploads');
    app.use('/uploads', express.static(uploadsStatic, {
        setHeaders: (res) => {
            res.setHeader('Cache-Control', 'public, max-age=604800');
        }
    }));

    // Static client in production: files copied to dist/public at build time
    const staticDir = path.resolve(__dirname, 'public');
    app.use(express.static(staticDir, {
        setHeaders: (res, filePath) => {
            const fileName = path.basename(filePath);
            if (fileName === 'index.html') {
                res.setHeader('Cache-Control', 'no-cache');
            } else if (/\.[a-f0-9]{8,}\./.test(fileName)) {
                // Vite hashed assets
                res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            } else if (/\.(js|css|svg|png|jpg|jpeg|gif|webp|ico|woff2?)$/i.test(fileName)) {
                res.setHeader('Cache-Control', 'public, max-age=604800'); // 7 days
            }
        }
    }));
    // SPA fallback for client-side routes - must be the last route
    app.use((req, res, next) => {
        // Skip API and health check routes
        if (req.path.startsWith('/api') || req.path.startsWith('/healthz') || req.path.startsWith('/readyz')) {
            return next();
        }
        // Skip static files that were already handled by express.static
        if (req.path.includes('.')) {
            return next();
        }
        // Serve index.html for all other routes
        res.sendFile(path.join(staticDir, 'index.html'), (err) => {
            if (err) next(err);
        });
    });

    app.use(errorHandler);
    return app;
}