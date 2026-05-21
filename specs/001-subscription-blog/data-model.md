# Data Model: Subscription Blog

## Models

### User

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| email | String | unique, not null |
| name | String | |
| passwordHash | String | nullable (OAuth users) |
| image | String | nullable (avatar URL) |
| role | Enum | default: 'user', values: user, admin |
| subscriptionTier | Enum | default: 'none', values: none, basic, standard, premium |
| emailVerified | DateTime | nullable |
| createdAt | DateTime | default: now |
| updatedAt | DateTime | autoUpdate |
| deletedAt | DateTime | nullable (soft delete) |

**Associations**:
- `subscriptions` → Subscription[] (one-to-many, for history)
- `posts` → Post[] (one-to-many)
- `comments` → Comment[] (one-to-many)
- `donations` → Donation[] (one-to-many)
- `stripeCustomer` → StripeCustomer (one-to-one, nullable)

---

### Subscription

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| userId | UUID | FK → User.id |
| tier | Enum | values: basic, standard, premium |
| status | Enum | default: 'incomplete', values: incomplete, incomplete_expired, trialing, active, past_due, canceled, unpaid, expired |
| stripeSubscriptionId | String | unique, nullable |
| startDate | DateTime | |
| endDate | DateTime | nullable |
| createdAt | DateTime | default: now |

**Associations**:
- `user` → User (many-to-one)
- `payments` → Payment[] (one-to-many)

---

### StripeCustomer

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| userId | UUID | FK → User.id, unique |
| stripeCustomerId | String | unique, not null |
| createdAt | DateTime | default: now |

**Associations**:
- `user` → User (one-to-one)

---

### Payment

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| subscriptionId | UUID | FK → Subscription.id |
| stripeInvoiceId | String | unique, nullable |
| amount | Decimal(10,2) | not null |
| currency | String | default: 'USD' |
| status | Enum | values: pending, succeeded, failed, refunded |
| paidAt | DateTime | nullable |
| createdAt | DateTime | default: now |

**Associations**:
- `subscription` → Subscription (many-to-one)

---

### Post

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| title | String | not null |
| slug | String | unique, not null, indexed |
| summary | String | not null |
| body | Text | not null |
| coverImage | String | nullable (image URL) |
| authorId | UUID | FK → User.id |
| categoryId | UUID | FK → Category.id |
| accessLevel | Enum | default: 'basic', values: basic, standard, premium |
| published | Boolean | default: false |
| featured | Boolean | default: false |
| publishedAt | DateTime | nullable |
| createdAt | DateTime | default: now |
| updatedAt | DateTime | autoUpdate |
| deletedAt | DateTime | nullable (soft delete) |

**Associations**:
- `author` → User (many-to-one)
- `category` → Category (many-to-one)
- `comments` → Comment[] (one-to-many)

---

### Category

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| name | String | unique, not null |
| slug | String | unique, not null, indexed |
| description | String | nullable |
| createdAt | DateTime | default: now |

**Associations**:
- `posts` → Post[] (one-to-many)

---

### Comment

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| body | Text | not null |
| authorId | UUID | FK → User.id |
| postId | UUID | FK → Post.id |
| status | Enum | default: 'pending', values: pending, approved, rejected |
| createdAt | DateTime | default: now |
| updatedAt | DateTime | autoUpdate |

**Associations**:
- `author` → User (many-to-one)
- `post` → Post (many-to-one)

---

### Donation

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| donorName | String | not null |
| donorEmail | String | not null |
| amount | Decimal(10,2) | not null |
| currency | String | default: 'USD' |
| message | String | nullable |
| isAnonymous | Boolean | default: false |
| userId | UUID | FK → User.id, nullable |
| createdAt | DateTime | default: now |

**Associations**:
- `user` → User (many-to-one, nullable)

---

### Ad

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| title | String | not null |
| imageUrl | String | not null |
| linkUrl | String | not null |
| placement | Enum | values: header, sidebar, inline, footer |
| active | Boolean | default: true |
| startDate | DateTime | default: now |
| endDate | DateTime | nullable |
| createdAt | DateTime | default: now |

---

### WebhookEvent

| Field | Type | Constraints |
|-------|------|------------|
| id | UUID | PK, auto |
| eventId | String | unique (Stripe event ID) |
| type | String | not null (e.g., invoice.payment_succeeded) |
| payload | JSON | not null |
| processed | Boolean | default: false |
| createdAt | DateTime | default: now |

---

## Diagram

```
User (1) ───< Subscription (many)
  │
  ├──< Post (many) [author]
  ├──< Comment (many) [author]
  ├──< Donation (many) [optional]
  └── (1) StripeCustomer (1)

Post (1) ───< Comment (many)
  │
  ├── Category (many-to-one)
  └── User (many-to-one) [author]

Category (1) ───< Post (many)
Subscription (1) ───< Payment (many)
```

## State Transitions

### Subscription States

```
[incomplete] → [trialing] → [active] → [past_due] → [canceled]
     |              |           |          |           |
     |              |           |          └─→ [unpaid]
     |              |           |
     └──────────────┴───────────┴─→ [incomplete_expired] → [expired]
```

### Comment States

```
[pending] → [approved]
   |
   └─→ [rejected]
```

### User Role

```
[user] → [admin] (promotion only via DB/admin action)
```

---

## Validation Rules

- Email must be valid format and unique (case-insensitive)
- Password must be >= 8 characters on signup
- Post slug must be unique, URL-safe (lowercase, hyphenated)
- Subscription status changes are webhook-driven only (Stripe)
- Access level on posts must match existing subscription tier enum values
- Donation amount must be > 0
- Comments require minimum 5 characters

## Index Strategy

- `User.email` — unique index (lookup on login)
- `User.subscriptionTier` — composite index with `role` (listing queries)
- `Post.slug` — unique index (public URL lookups)
- `Post.categoryId` — index (category filtering)
- `Post.accessLevel` — index (content gating queries)
- `Post.published` + `Post.publishedAt` — composite index (public feeds)
- `Comment.postId` + `Comment.createdAt` — composite index (ordered comments)
- `Comment.status` — index (moderation queue)
- `WebhookEvent.eventId` — unique index (idempotency check)
