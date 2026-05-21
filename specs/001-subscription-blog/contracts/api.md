# API Contracts: Subscription Blog

## Base URL

- Development: `http://localhost:4000/api`
- Production: `https://api.example.com/api`

## Authentication

Most endpoints (except public GETs and auth routes) require a valid session via `Authorization: Bearer <token>` header or HTTP-only cookie.

---

### Auth

#### POST /auth/register
Register a new user with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "name": "Jane Doe",
  "password": "securePassword123"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Jane Doe",
  "role": "user",
  "subscriptionTier": "none"
}
```

**Errors:**
- 400 - Invalid email format
- 409 - Email already exists
- 400 - Password too short

---

#### POST /auth/login
Authenticate with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Jane Doe",
    "role": "user",
    "subscriptionTier": "basic"
  },
  "token": "jwt-token"
}
```

**Errors:**
- 401 - Invalid credentials
- 403 - Account suspended

---

#### POST /auth/oauth/callback
OAuth PKCE callback (handled by NextAuth on frontend, backend validates code).

**Request:**
```json
{
  "provider": "google",
  "code": "...",
  "codeVerifier": "..."
}
```

**Response (200):**
```json
{
  "user": { ... },
  "token": "jwt-token"
}
```

**Errors:**
- 400 - Invalid or expired code
- 400 - Invalid code_verifier

---

#### POST /auth/password-reset
Request password reset email.

**Request:**
```json
{ "email": "user@example.com" }
```

**Response (200):**
```json
{ "message": "If this email exists, a reset link was sent." }
```

**Errors:**
- 429 - Too many requests (email enumeration prevention)

---

#### POST /auth/password-reset/confirm
Confirm password reset with token.

**Request:**
```json
{
  "token": "reset-token",
  "newPassword": "newSecurePassword123"
}
```

**Response (200):**
```json
{ "message": "Password updated successfully." }
```

**Errors:**
- 400 - Invalid or expired token
- 400 - Password too short

---

### Subscriptions

#### GET /subscriptions
List available subscription tiers with pricing.

**Response (200):**
```json
{
  "tiers": [
    {
      "id": "basic",
      "name": "Basic",
      "price": 4.99,
      "currency": "USD",
      "interval": "month",
      "features": ["Feature 1", "Feature 2"]
    },
    {
      "id": "standard",
      "name": "Standard",
      "price": 9.99,
      "currency": "USD",
      "interval": "month",
      "features": ["Feature 1", "Feature 2", "Feature 3"]
    },
    {
      "id": "premium",
      "name": "Premium",
      "price": 19.99,
      "currency": "USD",
      "interval": "month",
      "features": ["All features"]
    }
  ]
}
```

---

#### POST /subscriptions
Create a new subscription via Stripe Checkout.

**Request:**
```json
{ "tier": "premium" }
```

**Response (201):**
```json
{
  "checkoutUrl": "https://checkout.stripe.com/...",
  "sessionId": "cs_123"
}
```

**Errors:**
- 400 - Invalid tier
- 409 - Active subscription exists

---

#### POST /subscriptions/manage
Manage existing subscription (redirect to Stripe Customer Portal).

**Response (200):**
```json
{ "portalUrl": "https://billing.stripe.com/..." }
```

---

#### POST /webhooks/stripe
Stripe webhook endpoint for subscription events.

**Request:**
Headers: `Stripe-Signature: <signature>`
Body: Stripe event payload

**Response (200):**
```json
{ "received": true }
```

**Events handled:**
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`
- `invoice.payment_failed`

---

### Posts

#### GET /posts
List published posts (public, filtered by tier access).

**Query:**
- `categoryId` — Filter by category
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10, max: 50)
- `accessLevel` — Filter by access level (for admin)

**Response (200):**
```json
{
  "posts": [
    {
      "id": "uuid",
      "title": "Post Title",
      "slug": "post-title",
      "summary": "Short summary...",
      "coverImage": "https://...",
      "accessLevel": "basic",
      "author": { "name": "Jane Doe", "image": "..." },
      "category": { "name": "Tech", "slug": "tech" },
      "publishedAt": "2025-05-21T00:00:00Z",
      "commentCount": 12
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

#### GET /posts/:slug
Get a single post by slug. Content gated by subscription tier.

**Response (200) — Authorized User:**
```json
{
  "id": "uuid",
  "title": "Post Title",
  "slug": "post-title",
  "summary": "Short summary...",
  "body": "<html>Full content</html>",
  "coverImage": "https://...",
  "accessLevel": "premium",
  "author": { "name": "Jane Doe", "image": "..." },
  "category": { "name": "Tech", "slug": "tech" },
  "publishedAt": "2025-05-21T00:00:00Z",
  "comments": [...]
}
```

**Response (200) — Unauthorized User (paywall preview):**
```json
{
  "id": "uuid",
  "title": "Post Title",
  "summary": "Short summary...",
  "accessLevel": "premium",
  "paywall": true,
  "preview": "First 200 chars of body..."
}
```

**Errors:**
- 404 - Post not found or unpublished
- 403 - Insufficient subscription tier for premium content

---

### Comments

#### GET /comments
List approved comments for a post.

**Query:**
- `postId` (required)
- `page`, `limit`

**Response (200):**
```json
{
  "comments": [
    {
      "id": "uuid",
      "body": "Great post!",
      "author": { "name": "John", "image": "..." },
      "createdAt": "2025-05-21T00:00:00Z"
    }
  ]
}
```

---

#### POST /comments
Create a new comment (requires auth).

**Request:**
```json
{
  "postId": "uuid",
  "body": "Great post!"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "body": "Great post!",
  "author": { "name": "John", "image": "..." },
  "status": "pending",
  "createdAt": "2025-05-21T00:00:00Z"
}
```

**Errors:**
- 400 - Body too short (< 5 chars)
- 404 - Post not found

---

### Admin Dashboard

All admin endpoints require `role: "admin"`.

#### GET /admin/users
List all users with pagination and search.

**Query:**
- `page`, `limit`
- `search` — Email or name search
- `role`, `subscriptionTier` — Filters

**Response (200):**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "name": "Jane Doe",
      "role": "user",
      "subscriptionTier": "premium",
      "createdAt": "2025-05-21T00:00:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 100 }
}
```

---

#### PUT /admin/users/:id/suspend
Suspend a user account.

**Response (200):**
```json
{ "message": "User suspended successfully." }
```

---

#### GET /admin/posts
List all posts (published and unpublished) with edit controls.

**Response (200):**
```json
{
  "posts": [
    {
      "id": "uuid",
      "title": "Post Title",
      "slug": "post-title",
      "accessLevel": "premium",
      "published": true,
      "featured": false,
      "author": { "name": "Jane Doe" },
      "publishedAt": "2025-05-21T00:00:00Z"
    }
  ]
}
```

---

#### POST /admin/posts
Create a new post (admin only).

**Request:**
```json
{
  "title": "New Post",
  "summary": "Short summary...",
  "body": "<html>Content</html>",
  "categoryId": "uuid",
  "accessLevel": "premium",
  "coverImage": "https://...",
  "published": true,
  "featured": false
}
```

**Response (201):**
```json
{ "id": "uuid", "slug": "new-post", "publishedAt": "2025-05-21T00:00:00Z" }
```

**Errors:**
- 400 - Slug already exists
- 400 - Invalid category
- 403 - Admin only

---

#### GET /admin/comments/pending
List comments awaiting moderation.

**Response (200):**
```json
{
  "comments": [
    {
      "id": "uuid",
      "body": "Comment text...",
      "author": { "name": "John" },
      "post": { "title": "Post Title", "slug": "post-title" },
      "createdAt": "2025-05-21T00:00:00Z"
    }
  ]
}
```

---

#### PUT /admin/comments/:id
Update comment status (approve/reject).

**Request:**
```json
{ "status": "approved" } // or "rejected"
```

**Response (200):**
```json
{ "message": "Status updated successfully." }
```

---

### Donations

#### POST /donations
Create a donation record (no auth required).

**Request:**
```json
{
  "donorName": "John Doe",
  "donorEmail": "john@example.com",
  "amount": 25.00,
  "currency": "USD",
  "message": "Keep up the great work!",
  "isAnonymous": false
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "donorName": "John Doe",
  "amount": 25.00,
  "createdAt": "2025-05-21T00:00:00Z"
}
```

---

### Ads

#### GET /ads
List active ads (public). Premium subscribers see fewer/no ads.

**Query:**
- `placement` — Filter by ad placement (header, sidebar, inline, footer)

**Response (200):**
```json
{
  "ads": [
    {
      "id": "uuid",
      "title": "Ad Title",
      "imageUrl": "https://...",
      "linkUrl": "https://...",
      "placement": "sidebar"
    }
  ]
}
```

---

## Error Format

All errors follow this format:

```json
{
  "error": "User-friendly error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

Common error codes:
- `UNAUTHORIZED` — 401
- `FORBIDDEN` — 403
- `NOT_FOUND` — 404
- `VALIDATION_ERROR` — 400
- `CONFLICT` — 409
- `RATE_LIMITED` — 429
- `INTERNAL_ERROR` — 500
