import 'dotenv/config'
import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || '127.0.0.1',
    port: Number(process.env.SMTP_PORT || 1025),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
})

export function sendResetMail(to, link) {
    return transporter.sendMail({
        from: process.env.SMTP_USER || 'no-reply@example.com',
        to,
        subject: 'Password reset',
        text: `Open this link within one hour to set a new password:\n${link}`,
    })
}
