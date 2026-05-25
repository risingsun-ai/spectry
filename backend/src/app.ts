import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import { errorHandler } from './middleware/error';
import { sanitizeInput } from './middleware/sanitize';
import { logger } from './utils/logger';
import { authRoutes } from './modules/auth/routes';
import { subscriptionRoutes } from './modules/subscriptions/routes';
import { handleWebhook } from './modules/subscriptions/webhook';
import { postsRoutes } from './modules/posts/routes';
import { adminRoutes } from './modules/admin/routes';
import { categoriesRoutes } from './modules/categories/routes';
import { commentsRoutes } from './modules/comments/routes';
import { donationsRoutes } from './modules/donations/routes';
import { adsRoutes } from './modules/ads/routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.cors.origin, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(
  '/api/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  (req, _res, next) => {
    req.body = req.body.toString();
    next();
  },
  handleWebhook,
);

app.use(express.json({ limit: '10kb' }));
app.use(sanitizeInput);

app.use('/api/auth', authRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/comments', commentsRoutes);
app.use('/api/donations', donationsRoutes);
app.use('/api/ads', adsRoutes);

app.use(errorHandler);

const PORT = env.port;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`, { env: env.nodeEnv });
  });
}

export { app };
