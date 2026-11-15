import dotenv from 'dotenv';
dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

export const config = {
    nodeEnv: process.env.NODE_ENV || 'development',
    isProd,
    port: parseInt(process.env.PORT || '8080', 10),
    frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    jwtSecret: process.env.SESSION_SECRET || 'dev-secret',
    cookieName: process.env.COOKIE_NAME || 'sid',
    refreshCookieName: process.env.REFRESH_COOKIE_NAME || 'srid',
    cookieSecure: isProd,
    cspReportUri: process.env.CSP_REPORT_URI,
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
    redis: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
    },
    email: {
        from: process.env.EMAIL_FROM || 'no-reply@example.com',
        // Choose one of the following approaches:
        // SMTP (nodemailer):
        smtpHost: process.env.SMTP_HOST,
        smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
        smtpUser: process.env.SMTP_USER,
        smtpPass: process.env.SMTP_PASS,
        // Or SendGrid:
        sendgridApiKey: process.env.SENDGRID_API_KEY,
        sendgridApiSendUri: process.env.SENDGRID_API_SEND_URI || 'https://api.sendgrid.com/v3/mail/send',
        verificationBaseUrl: process.env.EMAIL_VERIFY_BASE_URL || 'https://api.example.com/api/auth/verify-email'
    },
};