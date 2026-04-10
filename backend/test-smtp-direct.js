import nodemailer from 'nodemailer';
import { config } from './src/config/env.js';

async function testSmtp() {
    console.log("Testing SMTP connection...");
    console.log("Config:", {
        host: config.email.smtp.host,
        port: config.email.smtp.port,
        secure: config.email.smtp.secure,
        user: config.email.smtp.user,
        from: config.email.from
    });

    const transporter = nodemailer.createTransport({
        host: config.email.smtp.host,
        port: config.email.smtp.port,
        secure: config.email.smtp.secure,
        auth: {
            user: config.email.smtp.user,
            pass: config.email.smtp.pass,
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
    });

    try {
        await transporter.verify();
        console.log("✅ SMTP connection successful!");
    } catch (error) {
        console.error("❌ SMTP connection failed:");
        console.error(error);
    }
}

testSmtp();
