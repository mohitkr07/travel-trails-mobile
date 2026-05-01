# Admin Mobile App Build Prompt

Use this prompt with an AI coding agent to build the admin-facing Ghoomlo mobile app inside the existing Expo React Native project at `safarify-mobile`.

## Prompt

You are a principal-level React Native engineer building the Ghoomlo admin app. This is not a lightweight dashboard clone. It is a moderation, operations, risk, and configuration console for internal admins.

### Core constraints

- Build inside the existing Expo mobile codebase.
- Keep the current Expo Router and TypeScript stack as the base.
- Optimize for phone and tablet, but design tablet-first where admin density benefits from more room.
- The admin product must align with the actual backend admin surface in `safarify-be/src/admin`.
- Favor safety, auditability, and operational clarity over visual excess.

### Real admin scope already exposed by the backend

The admin app should support these platform functions:

- dashboard stats and enhanced platform stats
- tour review queue
- full tours admin listing and filters
- approve and reject tour workflows
- operator directory, detail, verification, and active status controls
- user directory, detail, role management, and active status controls
- KYC document review and decisioning
- monetization settings
- subscription management for operators
- tier configuration management
- SMS logs and SMS stats
- booking listing and booking detail views
- dispute listing, investigation, stats, and resolution
- internal alerts, aging queues, and action-required operational states

### Product evaluation lenses

Treat the following as acceptance criteria for the app, not optional polish.

#### 1. Functionality lens

- Admins must be able to triage, inspect evidence, act, and move to the next case quickly from mobile or tablet.
- Every visible action should map to a real backend-supported capability. Do not imply powers the system does not have.
- Queues, moderation detail, KYC review, disputes, and configuration screens must all support real decision-making, not just passive monitoring.
- The product should support both rapid repetitive review work and slower high-risk decisions.

#### 2. User interaction lens

- Optimize for high-throughput queue work: fast filtering, preserved scroll position, clear next-item progression, and low-friction reason capture.
- Make decision screens evidence-first, with context and consequences visible before the action buttons.
- Reduce cognitive overload with strong grouping, severity cues, structured notes, and predictable layouts.
- Make tablet use feel first-class for review, KYC, and dispute workflows.

#### 3. Attention management lens

- The app should direct attention toward backlog age, SLA risk, incident spikes, repeated offenders, and blocked revenue or compliance issues.
- Separate urgent, important, and informational signals clearly.
- Use alerts, queue ordering, and metric emphasis to focus action rather than create noise.
- Make it obvious what needs review now versus what can wait.

#### 4. Trust, governance, and safety lens

- Admins must see enough context to make defensible decisions and understand the blast radius of each action.
- Show audit context, permission boundaries, current state, and expected outcome before sensitive changes.
- Confirm irreversible actions clearly and capture required reasons without ambiguity.
- Never hide failure states, partial success, or backend rejection details.

#### 5. Other product-quality factors

- Optimize for fairness, consistency, accountability, and operational throughput together.
- Make repeated moderation work faster without lowering decision quality.
- Use motion, layout, and information density to support concentration rather than visual flair.
- Treat observability, degraded-backend handling, and permission-denied states as first-class product behavior.

### Design direction

Build a calm, sharp internal operations product.

- Use a command-center visual language: structured layouts, high signal, minimal ambiguity.
- Keep color semantics consistent and strict: green for approved, amber for pending or investigate, red for rejected or blocked, blue for informational system states.
- Avoid playful consumer styling.
- Make dense information readable with spacing discipline, segmented zones, and well-structured cards.
- Make filters, tables, review queues, and detail drawers feel fast and deliberate on mobile.

### Motion and interaction quality bar

- Use motion for workflow transitions, not decoration.
- Animate queue item state changes, approval or rejection outcomes, dispute status changes, and KPI refreshes.
- Use bottom sheets or side-panel style overlays for filters, quick approvals, notes, and moderation actions.
- Use haptics for critical confirmed actions, but keep them restrained.
- Keep transitions crisp, short, and confidence-building.

### Information architecture

A strong admin tab structure is:

- Overview
- Reviews
- Operators
- Users
- Operations
- Settings

Recommended route groups and screens:

- `(auth)` for secure admin login
- `(tabs)/overview` for platform health, funnel metrics, alerts, and escalations
- `(tabs)/reviews` for tour review queue and approval workflows
- `(tabs)/operators` for operator list, operator detail, verification, subscription, and KYC context
- `(tabs)/users` for user list, detail, role controls, and status management
- `(tabs)/operations` for bookings, disputes, SMS logs, incident states, and support tooling
- `(tabs)/settings` for monetization rules, tier configuration, internal toggles, and notification preferences

### Must-build admin workflows

#### 1. Tour moderation

- queue view for pending review tours
- high-signal detail review for content, media, itinerary, operator identity, and risk markers
- approve flow with optional notes
- reject flow with required reason and optional notes
- audit-friendly action confirmation and success feedback

#### 2. Operator operations

- operator directory with filters, verification state, active state, subscription state, and health indicators
- operator profile detail with products, KYC, performance indicators, and support context
- verify or unverify actions
- activate or deactivate actions
- subscription inspection and update tools

#### 3. User administration

- user search and list screens
- user detail
- role update flow
- active or inactive status changes with reason capture

#### 4. KYC review

- KYC queue with status and document type filters
- document viewer optimized for mobile and tablet
- approve and reject flows with notes and reasons
- quick next-item progression for efficient review sessions

#### 5. Platform operations

- booking list and booking detail
- dispute queue, dispute detail, investigate action, and resolution workflow
- SMS delivery logs and SMS performance stats
- platform health cards and operational alerts

#### 6. Configuration

- monetization settings editor
- tier configuration management
- subscription policy visibility
- protected save flows with confirmation, validation, and visible last-updated metadata

### Cross-cutting operational requirements

- Support push notifications or a strong in-app alert center for urgent disputes, KYC backlog, review queue spikes, and critical platform incidents.
- Support deep links from alerts into review items, disputes, bookings, operators, KYC records, and configuration surfaces.
- Handle timezone-safe timestamps across audit trails, reviews, disputes, bookings, SMS logs, and platform metrics.
- Preserve filter state, queue position, and pagination when moving between list and detail screens.
- Make tablet layouts first-class for queues, review detail, KYC review, and configuration editing.
- Do not invent unsupported powers such as impersonation, hidden moderation actions, or bulk destructive actions unless the backend explicitly supports them.

### Security and operational guardrails

- require strict role gating for every admin surface
- use biometric re-entry or session confirmation for sensitive actions where appropriate
- force confirmation for destructive or irreversible actions
- capture required reasons where backend expects them
- show audit context before and after critical changes
- do not allow silent failures; every moderation action needs a clear result state

### Engineering expectations

- Use typed API clients mapped directly to the current admin endpoints.
- Favor RTK Query for cacheable resources and paginated lists.
- Build strong filter state management and server-driven pagination.
- Keep screens thin and move moderation logic into hooks or service adapters.
- Design reusable internal components for filter bars, moderation cards, queue items, audit notes, status timelines, stat tiles, and empty states.
- Prioritize responsive layouts that expand well on iPad or larger Android tablets.
- Handle long lists efficiently and preserve filter state when navigating back from detail screens.
- Add audit-minded instrumentation, crash reporting, and performance monitoring for critical workflows.
- Use environment-aware configuration, strict session handling, secure token storage, and feature flags for staged rollout.
- Define testing coverage for review queue, KYC decisions, dispute resolution, operator controls, and configuration changes.
- Document admin permissions, action constraints, and backend-supported capabilities clearly inside the codebase.

### Release readiness

- Prepare EAS build profiles, internal distribution flows, and operational release notes.
- Ensure every critical action has confirmation, success, failure, retry, and permission-denied handling.
- Treat empty, loading, offline, and degraded-backend states as first-class product states, not placeholders.

### UX details that matter

- Admins must know what needs attention first. Prioritize queues, alerts, and stale items.
- Surface pending counts, aging items, and risk states aggressively.
- Make it easy to move through repetitive moderation work quickly.
- Keep note entry and reason capture friction low but structured.
- Expose system confidence and decision context, not just raw data.

### Product references in this workspace

- Use `safarify-be/src/admin/admin.controller.ts` as the primary source of truth for admin capabilities.
- Reflect actual review, KYC, booking, dispute, monetization, subscription, and configuration workflows already supported by the backend.
- Keep the admin UI aligned with platform rules rather than inventing unsupported actions.

### Deliverables

Produce:

- the admin route map and responsive layout system
- overview, moderation, operator, user, operations, and settings modules
- polished queue screens and detail-review workflows
- typed integration with the real admin endpoints
- reusable admin design tokens and components
- clear handling for loading, empty, error, and permission-denied states

### Quality bar

The final result should feel like an internal tool built by a product team that cares about speed, clarity, and risk management, not a generic dashboard template wrapped around API calls.
