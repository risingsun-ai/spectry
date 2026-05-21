# Implementation Plan: Subscription Blog

**Branch**: `001-subscription-blog` | **Date**: 2025-05-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-subscription-blog/spec.md`

## Summary

Subscription-based blogging platform with three tiers (Basic, Standard, Premium). Users authenticate via email/password or OAuth PKCE/credential flow, manage subscriptions, and access premium content based on tier. Admins manage content, users, comments, donations, ads, and settings via dashboard. Built with Next.js v16 + NextAuth v5 + Tailwind (frontend) and Express.js + Prisma ORM (backend).

## Technical Context

**Language/Version**: TypeScript (strict mode) for both frontend and backend

**Primary Dependencies**:
- Frontend: Next.js v16, NextAuth v5, Tailwind CSS
- Backend: Express.js, Prisma ORM
- Payment: Stripe SDK
- Email: Nodemailer (password reset, email validation)

**Storage**: PostgreSQL via Prisma ORM

**Testing**: Jest + React Testing Library (unit), Supertest (API integration), Cypress (E2E)

**Target Platform**: Web application (responsive desktop + mobile browsers)

**Project Type**: Web application (full-stack: Next.js frontend + Express.js backend)

**Performance Goals**: Page load < 2s, API response < 200ms p95, 100 concurrent users

**Constraints**: Subscription tier content gating, OAuth PKCE + credential flow auth, email validation required

**Scale/Scope**: 10k-100k users initially, 50+ admin dashboard screens, premium content gating

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Code Quality Gate**: ✅ PASS — TypeScript strict mode enables compile-time type checking. ESLint + Prettier configured. Code reviews enforced via PR workflow.

**Testing Gate**: ✅ PASS — TDD enforced: Jest for unit tests (80%+ coverage target), Supertest for API contract tests, Cypress for E2E. Integration tests for all API endpoints.

**UX Consistency Gate**: ✅ PASS — REST API follows consistent JSON response patterns. Frontend uses Tailwind design system for consistent UI. Error responses follow standard format: `{ error: string, code: string, details?: object }`.

**Performance Gate**: ✅ PASS — Documented performance targets (< 200ms API p95, < 2s page load). Database queries via Prisma with proper indexing. Next.js SSR/SSG for optimal page loads.

## Project Structure

### Documentation (this feature)

```text
specs/001-subscription-blog/
├── plan.md           # This file
├── research.md       # Phase 0 output
├── data-model.md     # Phase 1 output
├── quickstart.md     # Phase 1 output
├── contracts/        # Phase 1 output
│   ├── auth.md
│   ├── posts.md
│   ├── subscriptions.md
│   ├── comments.md
│   ├── categories.md
│   ├── donations.md
│   ├── ads.md
│   └── admin.md
└── tasks.md          # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── config/          # Environment, database, auth configuration
│   ├── middleware/       # Auth, validation, error handling middleware
│   ├── modules/
│   │   ├── auth/        # Auth controller, service, routes, validators
│   │   ├── users/       # User management controller, service, routes
│   │   ├── posts/       # Posts controller, service, routes
│   │   ├── categories/  # Categories controller, service, routes
│   │   ├── comments/    # Comments controller, service, routes
│   │   ├── subscriptions/ # Subscriptions controller, service, routes
│   │   ├── donations/   # Donations controller, service, routes
│   │   ├── ads/         # Ads controller, service, routes
│   │   └── admin/       # Admin controller, service, routes
│   ├── prisma/          # Prisma schema, migrations, seed
│   ├── utils/           # Shared utilities, helpers
│   └── app.ts           # Express app entry point
├── tests/
│   ├── unit/            # Unit tests per module
│   ├── integration/     # API integration tests
│   └── contract/        # Contract tests for API endpoints
├── tsconfig.json
├── jest.config.ts
└── package.json

frontend/
├── src/
│   ├── app/             # Next.js App Router pages
│   │   ├── (auth)/      # Auth pages: signin, signup, reset-password
│   │   ├── (public)/    # Public pages: home, blog, post view
│   │   ├── (subscriber)/ # Subscriber pages: dashboard, subscription manage
│   │   └── (admin)/     # Admin dashboard pages
│   ├── components/
│   │   ├── ui/          # Reusable UI primitives (Tailwind)
│   │   ├── auth/        # Auth forms, OAuth buttons
│   │   ├── blog/        # Post cards, post list, post content
│   │   ├── subscription/ # Tier cards, pricing table
│   │   ├── comments/    # Comment list, comment form
│   │   ├── admin/       # Admin dashboard components
│   │   └── layout/      # Header, footer, sidebar, navigation
│   ├── lib/
│   │   ├── auth.ts      # NextAuth configuration
│   │   ├── api-client.ts # Backend API client
│   │   └── utils.ts     # Frontend utilities
│   ├── hooks/           # Custom React hooks
│   ├── types/           # TypeScript type definitions
│   └── styles/          # Global Tailwind styles
├── cypress/
│   ├── e2e/             # End-to-end tests
│   └── support/         # Cypress support files
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

**Structure Decision**: Web application structure (Option 2) selected. Separate `backend/` and `frontend/` directories reflect the distinct Express.js and Next.js applications. Each has its own package.json, TypeScript config, and test setup. The backend uses a modular architecture grouped by domain (auth, posts, subscriptions, etc.). The frontend uses Next.js App Router with route groups for auth, public, subscriber, and admin contexts.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. All constitution gates pass.
