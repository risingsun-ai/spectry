import { Request, Response, NextFunction } from 'express';
import { canAccessContent } from '../modules/posts/service';
import { ForbiddenError } from '../utils/errors';

export function contentGate(req: Request, _res: Response, next: NextFunction): void {
  const userTier = req.user?.subscriptionTier || 'none';
  const requiredLevel = (req as unknown as Record<string, unknown>).accessLevel as string;

  if (requiredLevel && !canAccessContent(userTier, requiredLevel)) {
    throw new ForbiddenError('Insufficient subscription tier for this content');
  }

  next();
}
