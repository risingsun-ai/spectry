# Tasks: Subscription Blog

**Input**: Design documents from `/specs/001-subscription-blog/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Tests are MANDATORY per Constitution. TDD required: tests must be written FIRST and FAIL before implementation. 80%+ coverage required for all new libraries.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/tests/`
- **Frontend**: `frontend/src/`, `frontend/cypress/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create backend project structure: `mkdir backend/src/{config,middleware,modules/{auth,users,posts,categories,comments,subscriptions,donations,ads,admin},prisma,utils}` and initialize package.json
- [ ] T002 [P] Create frontend project structure: `mkdir frontend/src/{app/{(auth),(public),(subscriber),(admin)},components/{ui,auth,blog,subscription,comments,admin,layout},lib,hooks,types}` and initialize package.json
- [ ] T003 [P] Configure linting, formatting, and type-checking tools (Code Quality Gate) — ESLint, Prettier, TypeScript strict mode in both `backend/tsconfig.json` and `frontend/tsconfig.json`
- [ ] T004 [P] Initialize Prisma in `backend/prisma/schema.prisma` with all entities from data-model.md
- [ ] T005 [P] Configure Next.js + Tailwind CSS in `frontend/next.config.ts` and `frontend/tailwind.config.ts`
- [ ] T006 Configure environment variables: create `backend/.env` and `frontend/.env` from quickstart.md
- [ ] T007 Set up NextAuth v5 configuration in `frontend/src/lib/auth.ts` with CredentialsProvider and OAuth PKCE flows
- [ ] T008 Configure error handling and logging infrastructure in `backend/src/middleware/error.ts` and `backend/src/utils/logger.ts`
- [ ] T009 Setup environment configuration management in `backend/src/config/env.ts`
- [ ] T010 [P] Configure code quality infrastructure (lint, format, typecheck, coverage) — add npm scripts to both package.json files
- [ ] T011 [P] Set up Jest configuration for backend (`backend/jest.config.ts`) and frontend (`frontend/jest.config.ts`)

**Checkpoint**: Backend and frontend builds succeed, Prisma schema compiles, environment variables loaded.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T012 [P] Implement Prisma database connection and seed script in `backend/src/prisma/client.ts` and `backend/src/prisma/seed.ts`
- [ ] T013 [P] Implement authentication/authorization framework — JWT generation/validation, password hashing in `backend/src/modules/auth/service.ts`
- [ ] T014 [P] Setup API routing and middleware structure in `backend/src/app.ts` with modular Express routers
- [ ] T015 Create base models/entities for User, SubscriptionTier, Role in `backend/prisma/schema.prisma` that all stories depend on
- [ ] T016 Configure error handling and logging infrastructure (Performance Gate) — structured logging with Pino in `backend/src/utils/logger.ts`
- [ ] T017 [P] Configure code quality infrastructure (lint, format, typecheck, coverage) — add npm scripts to both package.json files
- [ ] T018 Configure frontend API client in `frontend/src/lib/api-client.ts` with axios/fetch interactor

**Checkpoint**: Foundation ready — database seeded, auth middleware tested, API routes load, frontend can call backend.

---

## Phase 3: User Story 1 — User Registration & Authentication (Priority: P1) 🎯 MVP

**Goal**: Users can register with email/password or OAuth, sign in, and manage their profile.

**Independent Test**: A new user can register, verify email, reset password, and log out. The session persists across page refreshes.

### Tests for User Story 1 (MANDATORY) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation. 80%+ coverage required.**

- [ ] T019 [P] [US1] Contract test for `POST /api/auth/register` in `backend/tests/contract/auth/register.contract.test.ts`
- [ ] T020 [P] [US1] Integration test for `POST /api/auth/login` in `backend/tests/integration/auth/login.integration.test.ts`
- [ ] T021 [P] [US1] Unit test for password hashing in `backend/tests/unit/auth/hash.test.ts`
- [ ] T022 [P] [US1] E2E test for signup flow in `frontend/cypress/e2e/auth/signup.cy.ts`

### Implementation for User Story 1

- [ ] T023 [P] [US1] Create User model in `backend/prisma/schema.prisma` (included in base schema)
- [ ] T024 [US1] Implement auth controller in `backend/src/modules/auth/controller.ts` — register, login, logout
- [ ] T025 [US1] Implement auth service in `backend/src/modules/auth/service.ts` — validate credentials, generate JWT
- [ ] T026 [US1] Implement auth routes in `backend/src/modules/auth/routes.ts` — mount under `/api/auth`
- [ ] T027 [US1] Implement email verification in `backend/src/modules/auth/verify-email.ts`
- [ ] T028 [US1] Implement password reset flow in `backend/src/modules/auth/reset-password.ts`
- [ ] T029 [US1] Build sign up page in `frontend/src/app/(auth)/signup/page.tsx`
- [ ] T030 [US1] Build sign in page in `frontend/src/app/(auth)/signin/page.tsx`
- [ ] T031 [US1] Build password reset request page in `frontend/src/app/(auth)/reset-password/page.tsx`
- [ ] T032 [US1] Build password reset confirmation page in `frontend/src/app/(auth)/reset-password/confirm/page.tsx`
- [ ] T033 [US1] Add auth guards and session handling in `frontend/src/lib/auth.ts` with NextAuth v5
- [ ] T034 [US1] Add header component with auth state in `frontend/src/components/layout/Header.tsx`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently.

---

## Phase 4: User Story 2 — Subscription Management (Priority: P1)

**Goal**: Users can select, pay for, and manage subscription tiers (Basic, Standard, Premium).

**Independent Test**: A user can view available tiers, complete Stripe Checkout, and have their subscription reflected in the profile.

### Tests for User Story 2 (MANDATORY) ⚠️

- [ ] T035 [P] [US2] Contract test for `POST /api/subscriptions` in `backend/tests/contract/subscriptions/create.contract.test.ts`
- [ ] T036 [P] [US2] Integration test for Stripe webhook handling in `backend/tests/integration/stripe/webhook.integration.test.ts`

### Implementation for User Story 2

- [ ] T037 [P] [US2] Create Subscription and StripeCustomer models in `backend/prisma/schema.prisma`
- [ ] T038 [US2] Implement subscription controller in `backend/src/modules/subscriptions/controller.ts`
- [ ] T039 [US2] Implement subscription service in `backend/src/modules/subscriptions/service.ts`
- [ ] T040 [US2] Implement Stripe Checkout integration in `backend/src/modules/subscriptions/stripe.ts`
- [ ] T041 [US2] Implement Stripe webhook handler in `backend/src/modules/subscriptions/webhook.ts`
- [ ] T042 [US2] Build subscription tiers page in `frontend/src/app/(subscriber)/subscriptions/page.tsx`
- [ ] T043 [US2] Build subscription management page in `frontend/src/app/(subscriber)/manage/page.tsx`
- [ ] T044 [US2] Add subscription tier card component in `frontend/src/components/subscription/TierCard.tsx`
- [ ] T045 [US2] Update User profile to show current tier in `frontend/src/app/(subscriber)/profile/page.tsx`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently.

---

## Phase 5: User Story 3 — Content Access & Premium Posts (Priority: P1)

**Goal**: Users can read blog posts with tier-based access restrictions; premium content gated.

**Independent Test**: Basic posts visible to all; Premium posts only accessible to Premium subscribers with paywall for others.

### Tests for User Story 3 (MANDATORY) ⚠️

- [ ] T046 [P] [US3] Contract test for `GET /api/posts/:slug` in `backend/tests/contract/posts/get.contract.test.ts`
- [ ] T047 [P] [US3] Integration test for content gating in `backend/tests/integration/posts/gating.integration.test.ts`

### Implementation for User Story 3

- [ ] T048 [P] [US3] Create Post model in `backend/prisma/schema.prisma`
- [ ] T049 [P] [US3] Create Category model in `backend/prisma/schema.prisma`
- [ ] T050 [US3] Implement posts controller in `backend/src/modules/posts/controller.ts` with tier filtering
- [ ] T051 [US3] Implement posts service in `backend/src/modules/posts/service.ts` with access check
- [ ] T052 [US3] Implement content gate middleware in `backend/src/middleware/content-gate.ts`
- [ ] T053 [US3] Build blog index page in `frontend/src/app/(public)/blog/page.tsx`
- [ ] T054 [US3] Build single post page with paywall in `frontend/src/app/(public)/blog/[slug]/page.tsx`
- [ ] T055 [US3] Add PostCard and Paywall components in `frontend/src/components/blog/`

**Checkpoint**: At this point, User Stories 1, 2, AND 3 should all work independently.

---

## Phase 6: User Story 4 — Admin Dashboard (Priority: P2)

**Goal**: Admins can manage users, posts, subscriptions, ads, donations, and settings.

**Independent Test**: Admin can log in, view dashboard, and perform CRUD on all entities.

### Tests for User Story 4 (MANDATORY) ⚠️

- [ ] T056 [P] [US4] Contract test for `GET /api/admin/users` in `backend/tests/contract/admin/users.contract.test.ts`
- [ ] T057 [P] [US4] Integration test for admin role authorization in `backend/tests/integration/admin/auth.integration.test.ts`

### Implementation for User Story 4

- [ ] T058 [P] [US4] Implement admin controller in `backend/src/modules/admin/controller.ts`
- [ ] T059 [US4] Implement admin service in `backend/src/modules/admin/service.ts`
- [ ] T060 [US4] Implement admin routes with role guards in `backend/src/modules/admin/routes.ts`
- [ ] T061 [US4] Build admin dashboard layout in `frontend/src/app/(admin)/layout.tsx`
- [ ] T062 [US4] Build admin users management page in `frontend/src/app/(admin)/users/page.tsx`
- [ ] T063 [US4] Build admin posts management page in `frontend/src/app/(admin)/posts/page.tsx`
- [ ] T064 [US4] Build admin subscriptions page in `frontend/src/app/(admin)/subscriptions/page.tsx`
- [ ] T065 [US4] Build admin ads management page in `frontend/src/app/(admin)/ads/page.tsx`
- [ ] T066 [US4] Build admin donations page in `frontend/src/app/(admin)/donations/page.tsx`

**Checkpoint**: At this point, Admin dashboard is fully functional and independently testable.

---

## Phase 7: User Story 5 — Category & Comment Management (Priority: P2)

**Goal**: Users can browse posts by category and leave comments on posts.

**Independent Test**: Users can filter posts by category and see approved comments; admins can moderate comments.

### Tests for User Story 5 (MANDATORY) ⚠️

- [ ] T067 [P] [US5] Contract test for `GET /api/categories` in `backend/tests/contract/categories/list.contract.test.ts`
- [ ] T068 [P] [US5] Integration test for comment moderation in `backend/tests/integration/comments/moderation.integration.test.ts`

### Implementation for User Story 5

- [ ] T069 [P] [US5] Implement categories controller in `backend/src/modules/categories/controller.ts`
- [ ] T070 [P] [US5] Implement categories service in `backend/src/modules/categories/service.ts`
- [ ] T071 [P] [US5] Implement comments controller in `backend/src/modules/comments/controller.ts`
- [ ] T072 [P] [US5] Implement comments service with moderation in `backend/src/modules/comments/service.ts`
- [ ] T073 [US5] Build category filter in blog index in `frontend/src/components/blog/CategoryFilter.tsx`
- [ ] T074 [US5] Build comment section in post page in `frontend/src/components/comments/CommentSection.tsx`

**Checkpoint**: At this point, User Stories 4 and 5 are independently functional.

---

## Phase 8: User Story 6 — Donations & Advertising (Priority: P3)

**Goal**: Platform supports one-time donations and displays targeted ads.

**Independent Test**: Users can make donations; ads display based on subscription tier (hidden for Premium).

### Tests for User Story 6 (MANDATORY) ⚠️

- [ ] T075 [P] [US6] Contract test for `POST /api/donations` in `backend/tests/contract/donations/create.contract.test.ts`
- [ ] T076 [P] [US6] Integration test for ad targeting in `backend/tests/integration/ads/targeting.integration.test.ts`

### Implementation for User Story 6

- [ ] T077 [P] [US6] Implement donations controller in `backend/src/modules/donations/controller.ts`
- [ ] T078 [P] [US6] Implement donations service in `backend/src/modules/donations/service.ts`
- [ ] T079 [P] [US6] Implement ads controller in `backend/src/modules/ads/controller.ts`
- [ ] T080 [P] [US6] Implement ads service in `backend/src/modules/ads/service.ts`
- [ ] T081 [US6] Build donation form in `frontend/src/components/donation/DonationForm.tsx`
- [ ] T082 [US6] Build ad banner component in `frontend/src/components/ads/AdBanner.tsx`
- [ ] T083 [US6] Integrate ad display with subscription tier logic

**Checkpoint**: All user stories independently functional.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T084 [P] Documentation updates in `docs/` — API docs, README, deployment guide
- [ ] T085 Code cleanup and refactoring — address TODO comments, remove dead code
- [ ] T086 Performance optimization across all stories — database query optimization, frontend bundle size
- [ ] T087 [P] Additional unit tests (if requested) in `backend/tests/unit/` and `frontend/src/**/*.test.tsx`
- [ ] T088 Security hardening — rate limiting, input sanitization, CORS, helmet config
- [ ] T089 Run quickstart.md validation — ensure all setup steps work from scratch

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) — May integrate with US1 but should be independently testable
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) — May integrate with US1/US2 but should be independently testable
- **User Story 4 (P2)**: Depends on US1 (auth) for admin login; otherwise independent
- **User Story 5 (P2)**: Depends on US3 (posts) for commenting; otherwise independent
- **User Story 6 (P3)**: Can start after Foundational — May integrate with US1 for user context

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Contract test for POST /api/auth/register in backend/tests/contract/auth/register.contract.test.ts"
Task: "Integration test for POST /api/auth/login in backend/tests/integration/auth/login.integration.test.ts"

# Launch all models for User Story 1 together:
Task: "Create User model in backend/prisma/schema.prisma"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Auth)
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Add User Stories 4-6 → Test independently → Deploy/Demo
6. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Auth)
   - Developer B: User Story 2 (Subscriptions)
   - Developer C: User Story 3 (Content Access)
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence