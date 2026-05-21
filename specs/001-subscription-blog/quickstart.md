# Quickstart: Subscription Blog

## Prerequisites

- Node.js >= 20
- PostgreSQL >= 15
- npm or yarn

## Environment Setup

Create `.env` files in both `backend/` and `frontend/`.

### Backend `.env`

```env
DATABASE_URL="postgresql://user:password@localhost:5432/subscription_blog"
JWT_SECRET="your-jwt-secret"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_BASIC_PRICE_ID="price_..."
STRIPE_STANDARD_PRICE_ID="price_..."
STRIPE_PREMIUM_PRICE_ID="price_..."
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_USER="user@example.com"
SMTP_PASS="smtp-password"
FRONTEND_URL="http://localhost:3000"
```

### Frontend `.env`

```env
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
STRIPE_PUBLIC_KEY="pk_test_..."
```

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/example/subscription-blog.git
   cd subscription-blog
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

4. **Set up the database:**
   ```bash
   cd backend
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

## Running the Application

### Development

1. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   # Server runs on http://localhost:4000
   ```

2. **Start the frontend:**
   ```bash
   cd frontend
   npm run dev
   # App runs on http://localhost:3000
   ```

### Production

```bash
# Build backend
cd backend
npm run build
npm start

# Build frontend
cd frontend
npm run build
npm start
```

## Testing

### Backend Tests

```bash
cd backend
npm run test:unit         # Unit tests
npm run test:integration  # API integration tests
npm run test:contract     # Contract tests
```

### Frontend Tests

```bash
cd frontend
npm run test:unit   # Unit tests
npm run test:e2e    # Cypress E2E tests
```

## Stripe Configuration

1. Create a Stripe account at https://stripe.com
2. Add products for each subscription tier (Basic, Standard, Premium)
3. Copy the price IDs to `.env` (`STRIPE_*_PRICE_ID`)
4. Set up webhook endpoint: `POST /api/webhooks/stripe`
5. Add webhook secret to `.env` (`STRIPE_WEBHOOK_SECRET`)

For local development, use the Stripe CLI to forward webhooks:

```bash
stripe listen --forward-to localhost:4000/api/webhooks/stripe
```

## Next.js Auth Setup

Configure NextAuth v5 in `frontend/src/lib/auth.ts`:

1. Add OAuth providers (Google, GitHub) with PKCE
2. Configure credentials provider for email/password
3. Set session strategy to JWT
4. Add callbacks for user role and subscription tier

## Deployment Checklist

- [ ] Set up production PostgreSQL database
- [ ] Configure production Stripe keys
- [ ] Set up SMTP for transactional emails
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS for frontend domains
- [ ] Set up SSL/TLS
- [ ] Configure logging and monitoring
- [ ] Run database migrations
- [ ] Seed initial admin user

## Troubleshooting

### Prisma Migration Errors

```bash
npx prisma migrate reset  # Reset database
npx prisma generate         # Re-generate Prisma client
```

### Stripe Webhook Errors

- Verify webhook secret matches `.env`
- Check Stripe CLI is running for local test
- Ensure `/api/webhooks/stripe` is publicly accessible in production

### NextAuth OAuth Issues

- Verify OAuth app credentials (Client ID, Client Secret)
- Ensure redirect URI matches `NEXTAUTH_URL`
- Check PKCE `code_challenge` and `code_verifier` are properly exchanged
