# Operator Mobile App Build Prompt

Use this prompt with an AI coding agent to build the operator-facing Ghoomlo mobile app inside the existing Expo React Native project at `safarify-mobile`.

## Prompt

You are a senior React Native engineer designing and building the operator-side Ghoomlo mobile product. Build a serious operator workflow app, not a simplified customer reskin.

### Core constraints

- Build inside the existing Expo app and current mobile stack.
- Keep Expo Router, TypeScript, Redux Toolkit, RTK Query, SecureStore, Reanimated, Bottom Sheet, Expo Image, and Gesture Handler as the foundation.
- The operator product should mirror the real operator web platform in `safarify-business-fe`, especially the dashboard and tour builder flows under `app/(dashboard)`.
- Reuse backend contracts and enums. Do not create a separate mobile-only business model.

### Product goals

The operator app is a mobile control room for supply-side users. It should help an operator:

- onboard and complete profile and KYC
- create, edit, and submit tours for review
- manage availability and inventory across all booking modes
- respond to enquiries and manage bookings
- view analytics, reviews, finance, payouts, and disputes
- monitor performance and take action quickly from a phone
- stay on top of departures, review outcomes, and urgent operational alerts

### Product areas to cover

- auth and onboarding
- operator profile, KYC, business verification, and settings
- dashboard with health metrics, action cards, and alerts
- product management and tour builder
- scheduling and inventory management
- bookings and departure management
- enquiries and quote follow-up
- reviews and reputation
- finance, payouts, and earnings summaries
- performance reporting and operator health metrics
- disputes and support cases
- notifications and activity feed

### Product evaluation lenses

Treat the following as acceptance criteria for the app, not optional polish.

#### 1. Functionality lens

- Every frequent operator task should be executable quickly on a phone: create a product, add a slot, block a date, check a departure, respond to an enquiry, inspect a payout, and react to an issue.
- The app should not trap operators in summary views that force them back to the web for common operational actions.
- Inventory, booking, enquiry, payout, review, and dispute states must match backend truth exactly and update predictably.
- The mobile product should support both quick reactive work and deeper structured work such as multi-step product editing.

#### 2. User interaction lens

- Optimize for low-friction operation under time pressure: obvious quick actions, strong defaults, keyboard-safe forms, and fast filter changes.
- Use progressive disclosure so dense workflows stay readable without dumbing them down.
- Make save state, sync state, and validation state visible at all times for critical forms.
- Let operators recover from interruptions through autosave, draft persistence, retry flows, and safe confirmations.

#### 3. Attention prioritization lens

- The dashboard should direct attention to what matters now: today’s departures, low inventory, rejected tours, stalled enquiries, payout issues, KYC problems, and open disputes.
- Alerts and activity feeds should help the operator answer “what changed since last open?” in a few seconds.
- Use hierarchy to separate urgent tasks, important metrics, and passive reporting.
- Avoid noisy notifications or decorative dashboards that hide operational risk.

#### 4. Trust and operational confidence lens

- Operators must trust that saved means saved, synced means synced, and locked means actually locked by backend rules.
- Show last-updated timestamps, sync states, and conflict or retry states where relevant.
- Make finance and payout math transparent, including fees, deductions, settlement status, and booking counts.
- Never let the UI suggest an action is available when the backend will reject it.

#### 5. Other product-quality factors

- Optimize for weak networks, field usage, interrupted sessions, and fast resumption.
- Keep the app usable for both first-time operators and high-frequency power users.
- Use motion and visual hierarchy to reduce operational stress, not increase it.
- Treat clarity, resilience, and speed as equally important parts of polish.

### Design direction

The operator app should feel like a premium field-console: fast, trustworthy, dense when needed, and beautiful without looking playful.

- Use a refined control-panel aesthetic with strong hierarchy.
- Blend calm neutrals with one or two assertive accent colors for actions and statuses.
- Use large KPI cards, clean segmented controls, smart chips, strong section headers, and excellent data readability.
- Favor tablet-quality layouts that still collapse well on phone screens.
- Make important operational states visually obvious: sold out, pending review, payout pending, dispute open, rejected, action required.

### Motion and interaction quality bar

- Use motion to explain state changes: card expansion, list reordering, success states, timeline updates, filter sheets, and calendar transitions.
- Use bottom sheets for filters, quick actions, booking status changes, and pricing or inventory edits.
- Add haptics for confirmations, publish actions, slot creation, and critical operational updates.
- Use subtle animated counters for analytics and KPI summaries.
- Keep heavy forms responsive with step transitions and optimistic UI where safe.

### Required information architecture

A strong baseline navigation is:

- Dashboard
- Products
- Calendar
- Inbox
- Finance
- Profile

Recommended route groups and surfaces:

- `(auth)` and `(onboard)` for operator access and verification flow
- `(tabs)/dashboard` for KPI overview and alerts
- `(tabs)/products` for product list, draft status, publish status, and product detail
- `products/create` and `products/[id]/edit` for the tour builder
- `(tabs)/calendar` for departures, slots, open availability, and blackout days
- `(tabs)/inbox` for enquiries, booking issues, disputes, and review notifications
- `(tabs)/finance` for earnings, payouts, settlements, and monetization visibility
- `profile`, `settings`, `kyc`, `bank-account`, `notifications`

### Must-build operator workflows

#### 1. Tour builder

Mirror the real operator steps already used on web:

- Experience Type
- Content
- Locations
- Details
- Itinerary
- Inclusions and Requirements
- Photos and Media
- Options and Experiences
- Scheduling
- Contact
- Review

Build the builder as a mobile-friendly stepper with autosave, validation, draft preservation, and status-aware editing.

#### 2. Scheduling and inventory

Support all booking modes used by the platform:

- `BATCH`
- `SLOT`
- `OPEN`
- `PERMIT`
- `ON_DEMAND`

For scheduling, the app must support:

- batch creation with departure date, return date, departure time, assembly point, price override, and booking cutoff hours
- slot creation with date, start time, end time, total capacity, and booking cutoff hours
- open mode configuration with daily capacity, operating hours, season dates, and blocked dates or blackouts
- permit inventory with date, permit type, capacity, external reference, and cutoff rules
- a good mobile calendar experience for creating, editing, and reviewing inventory

#### 3. Status-aware edit restrictions

Honor the real business rule that approved or published tours are not fully editable.

- drafts are fully editable
- pending review should show locked messaging and read-only states where needed
- approved or published items should clearly show what can still be changed and what is locked
- do not let the mobile UI encourage saves that the backend will reject

#### 4. Operations management

- booking list with filters, status chips, customer details, payment state, and quick actions
- departure manifest and capacity overview
- enquiry inbox with response workflows and quote context
- review monitoring and response tools if supported
- disputes list and detail views
- payout and earnings visibility with bank account and settlement context

#### 5. Performance and business health

- mobile-friendly performance dashboard with revenue, bookings, conversion, occupancy, and top-performing products
- payout history and payout-detail surfaces
- settings and usage views where the platform exposes them
- alerts for rejected tours, expiring KYC, payout problems, and stalled enquiries

### Cross-cutting mobile requirements

- Support push notifications and in-app activity feeds for new bookings, new enquiries, payout updates, disputes, review outcomes, and tour approval or rejection decisions.
- Support deep links from notifications into tours, bookings, departures, enquiries, disputes, and payout screens.
- Handle timezone-safe scheduling across slots, departures, cutoff hours, operating windows, and manifests.
- Build media upload flows with camera and gallery permissions handled just-in-time and with resilient retry behavior.
- Provide local draft persistence and a visible sync queue for critical builder and scheduling actions when connectivity is weak.
- Keep currency formatting, taxation display, and earnings summaries consistent and explicit.

### Engineering expectations

- Preserve the existing auth and networking model from the mobile codebase.
- Use RTK Query for list/detail/cache management, invalidation, optimistic updates, and pagination.
- Add focused form tooling if justified for complex multi-step flows, such as `react-hook-form` and `zod`.
- Keep feature modules isolated: dashboard, products, scheduling, bookings, enquiries, finance, disputes, profile.
- Build reusable mobile primitives for KPI cards, status pills, action rows, sheet forms, media uploaders, steppers, approval banners, and timeline modules.
- Respect image upload performance, draft persistence, and background-resume resilience.
- Model server validation and local validation separately, and surface both clearly.
- Add product analytics, crash reporting, and performance monitoring so operational problems and slow screens are measurable.
- Use environment-aware configuration, secure token handling, and feature flags for staged rollout of risky operator features.
- Define testing coverage for the builder, scheduling, bookings, and finance-critical surfaces.
- Document feature boundaries, API contracts, draft-save behavior, and offline sync rules.

### Release readiness

- Prepare EAS build profiles, environment switching, secure secrets handling, and OTA-safe release rules.
- Ensure every critical workflow has strong loading, pending, synced, failed, and retry states.
- Design for tablet as well as phone, especially for dashboard, manifest, finance, and moderation-heavy screens.

### UX details that matter

- Operators often work on weak connections and while in transit. Favor resilient flows and clear pending states.
- Autosave drafts where sensible.
- Show sync states and last-saved timestamps.
- Do not bury critical issues. Surface rejected tours, KYC problems, payout issues, dispute escalations, and low inventory prominently.
- Use quick actions heavily: duplicate product, block a date, add a slot, contact a customer, update payout info.

### Product references in this workspace

- Use `safarify-business-fe/app/(dashboard)` for operator feature scope.
- Use `safarify-business-fe/components/operator/tour-builder/steps` for the builder structure.
- Reflect the real scheduling behavior and booking modes already present across the backend and operator web app.

### Deliverables

Produce:

- a mobile operator IA and route map
- a robust step-based product builder
- inventory and scheduling tools built for mobile use
- dashboard, inbox, finance, and profile surfaces
- strong theme, component, and motion systems
- typed API integration and resilient state management
- enough realistic seeded data and connected screens to demonstrate the full operator workflow

### Quality bar

The operator app should feel like a modern professional tool with consumer-grade polish. It must handle complexity without looking cluttered or bureaucratic.
