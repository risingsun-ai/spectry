# Research Findings: Subscription Blog

**Feature**: Subscription Blog (001-subscription-blog)

**Date**: 2025-05-21

## 1. NextAuth v5 with OAuth PKCE + Credential Flow

**Decision**: Dual-provider configuration — `CredentialsProvider` (email/password) + OAuth providers (GitHub, Google) with PKCE enabled. JWT session strategy (required for Credentials compatibility). Prisma adapter for OAuth user persistence only.

**Rationale**: JWT sessions are the only strategy compatible with both Credentials and OAuth providers simultaneously. PKCE is enforced by setting `authorization.params.response_type=code` and `checks: ["pkce"]` in the OAuth provider config. CredentialsProvider handles email/password authentication against the backend Express API by calling its auth endpoints. The Prisma adapter is used only to persist OAuth-linked accounts.

**Alternatives considered**:
- Database sessions — incompatible with `CredentialsProvider`, requires separate session store
- Separate auth systems for OAuth vs credentials — adds complexity, two token management systems
- Lucia / Better Auth — still maturing, less ecosystem support than NextAuth v5
- Supabase Auth — vendor lock-in, introduces additional infrastructure

**Implementation notes**:
- All login methods route through `auth.ts` callbacks
- Session JWT stores: `{ sub: userId, role, subscriptionTier }`
- Middleware (`middleware.ts`) validates subscription tier on protected routes
- PKCE flow: `code_challenge` → `code_verifier` exchange handled automatically by NextAuth

## 2. Stripe Subscription Integration

**Decision**: Stripe Checkout (hosted) for signup, Customer Portal for self-service management. Three Products (one per tier) with one Price each. Webhooks as sole source of truth for subscription state.

**Rationale**: Hosted Checkout reduces PCI compliance scope and handles payment UI complexity. Customer Portal gives users self-service upgrade/downgrade/cancel without custom UI. Webhook-driven state ensures consistency — the backend never assumes subscription state from client-side events.

**Alternatives considered**:
- Embedded Checkout — more PCI compliance scope required
- Custom subscription management UI — weeks of extra development work
- Paddle / LemonSqueezy — higher fees, vendor lock-in
- Chargebee — unnecessary abstraction layer for this scale

**Implementation notes**:
- `WebhookEvent` table in Prisma for idempotency (process each Stripe event once)
- Webhook endpoint: `POST /api/webhooks/stripe` with signature verification
- Subscription states: `active`, `past_due`, `canceled`, `incomplete`, `incomplete_expired`, `trialing`, `unpaid`
- On `customer.subscription.updated`: sync tier and status to User + Subscription records
- On `customer.subscription.deleted`: downgrade user access, log in history
- On `invoice.payment_failed`: notify user, mark subscription `past_due`

## 3. Prisma ORM Schema Design

**Decision**: Normalized schema with 12 models. PostgreSQL enums for `SubscriptionTier`, `SubscriptionStatus`, `PostAccessLevel`, `Role`, `CommentStatus`. UUID primary keys on all entities. Denormalized `subscriptionTier` on User for read performance.

**Rationale**: Enums provide type safety and constraint enforcement at the database level. UUIDs prevent ID enumeration attacks and enable distributed ID generation. Denormalizing `subscriptionTier` onto User avoids a JOIN on every auth check. `PostAccessLevel` enum (not boolean) supports future tier granularity beyond basic/premium.

**Alternatives considered**:
- Boolean `isPremium` — too limited for three-tier system
- Single-table subscription — loses history, no audit trail
- MongoDB — lacks relational integrity for entities like comments, subscriptions
- Drizzle ORM — no official Auth.js adapter, smaller ecosystem
- Autoincrement PKs — leak entity counts, vulnerable to iteration attacks

**Implementation notes**:
- Models: User, Account (NextAuth), Session, VerificationToken, Subscription, StripeCustomer, Post, Category, Comment, Donation, Ad, WebhookEvent
- Composite indexes on: `(postId, createdAt)` for comments, `(userId, status)` for subscriptions
- Soft deletes via `deletedAt` for User, Post, Comment
- `PostAccessLevel`: `basic`, `standard`, `premium`
- `SubscriptionTier`: `basic`, `standard`, `premium`
- `SubscriptionStatus`: `active`, `past_due`, `canceled`, `incomplete`, `incomplete_expired`, `trialing`, `unpaid`, `expired`

## 4. Content Gating Patterns

**Decision**: Three-layer system — (1) `middleware.ts` route protection, (2) server component data filtering via API, (3) `ContentGate` component for preview + paywall UX. Full premium content never sent to unauthorized clients.

**Rationale**: Server-side gating prevents content leakage (no content in HTML source for unauthorized users). Middleware-based route protection catches unauthorized navigation early. The `ContentGate` component provides a consistent paywall/upgrade prompt for ineligible content. "Freemium SEO" allows search engines to index post metadata (title, excerpt) without exposing premium body content.

**Alternatives considered**:
- Client-side-only gating — bypassable by disabling JavaScript or inspecting network
- Hard content wall with no preview — hurts SEO and conversion rates
- Vercel Edge Middleware — vendor coupling, less portable
- Stripe Entitlements — adds external dependency per content check

**Implementation notes**:
- Middleware enforces: `subscriptionTier >= post.accessLevel` (using tier hierarchy)
- API `/api/posts/:id` returns full body only if authorized, otherwise excerpt + paywall flag
- `ContentGate` component: shows paywall prompt with upgrade CTA for unauthorized tiers
- Public metadata (title, excerpt, author, date) always accessible for SEO

## 5. Email Validation and Password Reset Flow

**Decision**: Nodemailer with SMTP transport (dev: Gmail, prod: SendGrid/Postmark). `crypto.randomBytes(32)` tokens stored in database. 1-hour expiry for password reset, 24-hour expiry for email verification. Single-use tokens with immediate invalidation after use.

**Rationale**: Nodemailer is transport-agnostic — swap SMTP providers without code changes. Database-stored tokens enable tracking, revocation, and auditing. Reasonable expiry windows balance security with UX. Single-use tokens prevent replay attacks.

**Alternatives considered**:
- Resend SDK — less transport-agnostic, adds dependency
- Magic link authentication — spec explicitly requires password-based auth
- JWT-based tokens — cannot be revoked server-side once issued
- Redis storage — unnecessary infrastructure for token storage
- OTP codes — less secure, worse UX for email flows

**Implementation notes**:
- Rate limiting: 3 requests per email per hour for password reset
- Email enumeration prevention: consistent "If this email exists, we sent a link" messaging
- Token hashing via SHA-256 before storage
- Password reset endpoint: `POST /api/auth/reset-password` (request) + `POST /api/auth/reset-password/confirm` (execute)
- Email verification: auto-sent on signup, optional resend, verification state tracked on User model (`emailVerified` field)
- Dev setup: Gmail SMTP with app password; production: SendGrid or Postmark SMTP