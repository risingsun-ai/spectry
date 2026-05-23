import nodemailer from 'nodemailer';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';

const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.port === 465,
  auth: {
    user: env.smtp.user,
    pass: env.smtp.pass,
  },
});

export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  const verifyUrl = `${env.frontend.url}/verify-email?token=${token}`;

  try {
    await transporter.sendMail({
      from: `"Subscription Blog" <${env.smtp.user}>`,
      to: email,
      subject: 'Verify your email',
      html: `<p>Click <a href="${verifyUrl}">here</a> to verify your email. This link expires in 24 hours.</p>`,
    });
    logger.info('Verification email sent', { email });
  } catch (error) {
    logger.error('Failed to send verification email', { email, error: String(error) });
    throw error;
  }
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const resetUrl = `${env.frontend.url}/reset-password/confirm?token=${token}`;

  try {
    await transporter.sendMail({
      from: `"Subscription Blog" <${env.smtp.user}>`,
      to: email,
      subject: 'Reset your password',
      html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
    });
    logger.info('Password reset email sent', { email });
  } catch (error) {
    logger.error('Failed to send password reset email', { email, error: String(error) });
    throw error;
  }
}
