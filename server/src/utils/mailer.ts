import nodemailer from 'nodemailer';
import { config } from '../config.js';

export async function sendEmail(to: string, subject: string, html: string) {
    if (config.email.sendgridApiKey) {
        // Example with SendGrid
        const res = await fetch(config.email.sendgridApiSendUri, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${config.email.sendgridApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                personalizations: [{ to: [{ email: to }] }],
                from: { email: config.email.from },
                subject,
                content: [{ type: 'text/html', value: html }],
            }),
        });
        if (!res.ok) throw new Error(`SendGrid error: ${res.status}`);
        return;
    }
    // Fallback SMTP
    const transporter = nodemailer.createTransport({
        host: config.email.smtpHost,
        port: config.email.smtpPort,
        secure: config.email.smtpPort === 465,
        auth: config.email.smtpUser && config.email.smtpPass ? { user: config.email.smtpUser, pass: config.email.smtpPass } : undefined,
    } as any);
    await transporter.sendMail({ from: config.email.from, to, subject, html });
}