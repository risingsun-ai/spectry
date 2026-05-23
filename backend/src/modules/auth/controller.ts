import { Request, Response } from 'express';
import { prisma } from '../../prisma/client';
import { hashPassword, comparePassword, generateToken } from './service';
import { ConflictError, AuthenticationError, ValidationError } from '../../utils/errors';
import { createPasswordResetToken } from './reset-password';
import { sendPasswordResetEmail } from './verify-email';
import { logger } from '../../utils/logger';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const { email, name, password } = req.body;

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      throw new ConflictError('Email already exists');
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        subscriptionTier: true,
      },
    });

    logger.info('User registered', { userId: user.id, email: user.email });

    res.status(201).json(user);
  }

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user || !user.passwordHash) {
      throw new AuthenticationError('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid credentials');
    }

    if (user.deletedAt) {
      throw new AuthenticationError('Account suspended');
    }

    const token = generateToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      subscriptionTier: user.subscriptionTier,
    });

    logger.info('User logged in', { userId: user.id });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
        subscriptionTier: user.subscriptionTier,
      },
      token,
    });
  }

  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    const { email } = req.body;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (user) {
      const { token } = await createPasswordResetToken(user.id);
      await sendPasswordResetEmail(user.email, token);
      logger.info('Password reset requested', { userId: user.id });
    }

    res.json({ message: 'If this email exists, a reset link was sent.' });
  }

  async confirmPasswordReset(req: Request, res: Response): Promise<void> {
    const { token, newPassword } = req.body;

    const resetToken = await prisma.verificationToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.expires < new Date()) {
      throw new ValidationError('Invalid or expired token');
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { email: resetToken.identifier },
      data: { passwordHash },
    });

    await prisma.verificationToken.delete({ where: { token } });

    logger.info('Password reset completed', { email: resetToken.identifier });

    res.json({ message: 'Password updated successfully.' });
  }
}
