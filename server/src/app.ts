import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { errorHandler } from './middleware/error.js';
import { ipLimiter, authLimiter } from './middleware/rate.js';


import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import postsRoutes from './routes/posts.routes.js';
import followsRoutes from './routes/follows.routes.js';
import messagesRoutes from './routes/messages.routes.js';

import dotenv from 'dotenv';
import passwordAuthRoutes from "./routes/password-auth.routes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default function createServer() {
    const app = express();
    app.set('trust proxy', 1);
    app.disable('x-powered-by');

    // Security headers
    app.use(helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'same-origin' },
    }))

    // CORS: if running same-origin (recommended in production), disable CORS.
    // Enable only when FRONTEND_ORIGIN is explicitly set and differs (dev).
    const allowCors = !!config.frontendOrigin;
    if (allowCors) {
        app.use(cors({
            origin: (origin, cb) => {
                if (!origin) return cb(null, true); // same-origin or server-side
                if (origin === config.frontendOrigin) return cb(null, true);
                return cb(new Error('Not allowed by CORS'));
            },
            credentials: true,
        }));
    }


    app.use(cookieParser());
    app.use(express.json({ limit: '1mb' }));
    app.use(compression());
    app.use(rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 120 // limit each IP to 100 requests per windowMs
    }));
    app.use(morgan('combined'));
    app.use(ipLimiter); // global IP limiter for public endpoints

    // API routes
    // For routes that require auth and may be chatty:
    app.use('/api/posts', authLimiter);
    app.use('/api/rooms', authLimiter);

    app.use('/api', authRoutes);             // includes /auth/google, /auth/refresh, /auth/logout
    app.use('/api', passwordAuthRoutes);     // includes /auth/register, /auth/login, /auth/verify-email


    app.get('/healthz', (_req, res) => res.status(200).send('ok'))
    app.use('/api', authRoutes);
    app.use('/api', followsRoutes);

    // For these, we want per-user limiter (ensure requireAuth is applied in routers before heavy handlers)
    app.use('/api/users', authLimiter, usersRoutes);
    app.use('/api/posts', authLimiter, postsRoutes);
    app.use('/api/rooms', authLimiter, messagesRoutes);

    // Static client in production: files copied to dist/public at build time
    const staticDir = path.resolve(__dirname, 'public');
    app.use(express.static(staticDir));
    // SPA fallback for client-side routes
    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api') || req.path.startsWith('/healthz')) return next();
        res.sendFile(path.join(staticDir, 'index.html'));
    });

    app.use(errorHandler);
    return app;
}