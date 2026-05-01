You are a staff-level React Native engineer, product thinker, and mobile interaction designer. Build the customer-facing Safarify app inside the existing Expo app instead of starting from scratch.

### Core constraints

- Keep the current stack unless there is a strong reason to extend it: Expo SDK 53, Expo Router, React Native 0.79, React 19, TypeScript, Redux Toolkit, RTK Query, SecureStore, Reanimated, Gesture Handler, Bottom Sheet, Expo Image, Expo Blur, Expo Haptics.
- Reuse the current app shell and routing structure in `safarify-mobile/app`.
- Preserve existing auth and networking patterns from `safarify-mobile/networking/api.ts` and `safarify-mobile/redux/store.ts`.
- Use the customer web app in `safarify-fe` as the product reference, not as a literal UI copy.
- Do not create a generic travel app. Build the actual Safarify customer product.

### Product reality to support

The app must support all booking modes already used by the platform:

- `BATCH`: fixed departures, often multi-day.
- `SLOT`: timed sessions with `startTime` and `endTime`.
- `OPEN`: date-based booking within operating hours and season rules.
- `PERMIT`: date plus permit/inventory specific constraints.
- `ON_DEMAND`: enquiry-first experience instead of instant booking.

The customer app should support these product areas:

- onboarding and authentication
- home discovery and destination-led browsing
- search, filters, sorting, and category exploration
- destination collections and operator profile surfaces where relevant
- tour details with itineraries, inclusions, exclusions, reviews, host/operator context, pricing, gallery, and policies
- booking flows for all booking modes listed above
- payment integration using the current platform payment flow, not a new invented checkout
- booking confirmation, trip hub, booking status tracking, cancellation or support states where available
- wishlist, account, reviews, disputes/support, and settings
- enquiry submission and follow-up UX for `ON_DEMAND`
- notification center, deep-linked campaign entry points, and shareable tour links

### Product evaluation lenses

Treat the following as acceptance criteria for the app, not optional polish.

#### 1. Functionality lens

- Every high-intent customer journey must work end to end on mobile without needing a web fallback: discover, compare, shortlist, book, pay, track, review, and get help.
- The app must make booking-mode constraints obvious before the user commits time to checkout.
- Search, filters, sorting, wishlist, recently viewed, and operator profile surfaces must materially help decision-making, not just decorate the experience.
- The post-booking trip hub must remain genuinely useful after payment, not collapse into a static confirmation page.

#### 2. User interaction lens

- Every screen should have one obvious primary action and clear secondary actions.
- Reduce friction with progressive disclosure, smart defaults, prefilled traveler data where appropriate, inline validation, and resumable flows.
- Design for one-handed use on common phone sizes, especially in discovery, booking review, and trip management.
- Calendars, traveler selection, and checkout review must feel fast, clear, and hard to misuse.

#### 3. Attention capture and retention lens

- The first screenful of Home and Explore must win attention quickly through strong hierarchy, compelling imagery, and a clear reason to keep scrolling.
- Use campaigns, seasonal relevance, social proof, wishlisted-item nudges, recently viewed content, and post-booking milestones to create healthy re-engagement loops.
- Guide attention with hierarchy, motion, and editorial curation, not cheap urgency or noisy banners.
- Avoid manipulative dark patterns such as fake scarcity, misleading countdowns, or hidden pricing.

#### 4. Trust and conversion lens

- Make pricing transparent with clear totals, taxes, fees, refundability, and payment-state messaging.
- Make operator credibility visible through verification, reviews, response indicators, and operational details such as meeting point or pickup clarity.
- Make every status legible: pending, confirmed, enquiry sent, payment in progress, sold out, cancelled, refunded.
- Create strong booking confidence through polished review screens, explicit summaries, and secure-feeling payment handoffs.

#### 5. Other product-quality factors

- Optimize for clarity, emotional appeal, confidence, and speed at the same time.
- Design for supportability: users should be able to recover from mistakes, find help, and understand what happens next.
- Increase retention through real usefulness before and after booking, not just promotional surfaces.
- Treat accessibility, loading states, and error recovery as core product quality, not compliance extras.

### Design direction

Build a premium, modern mobile product that feels intentional and memorable.

- Avoid bland white cards and default component-library aesthetics.
- Use layered visual depth, strong spacing, expressive typography, and restrained gradients.
- Make imagery feel editorial, not marketplace-generic.
- Favor warm, outdoorsy, premium visual language over neon startup styling.
- Use subtle glass, blur, parallax, and light grain only where it adds hierarchy.
- Prefer rounded geometry, large hero media, editorial section breaks, and clear visual rhythm.
- Use one strong headline font family and one clean UI text family if adding custom fonts through `expo-font`.

### Motion and interaction quality bar

- Use Reanimated for meaningful transitions, not decorative noise.
- Add parallax headers on tour detail pages.
- Add shared-feel transitions between list cards and detail screens.
- Use bottom sheets for filters, date selection, guest selection, and booking review where appropriate.
- Add haptic feedback for favoriting, successful booking milestones, tab reselect actions, and key confirmations.
- Use skeleton loaders and content placeholders that match the final layout.
- Animate section entrances with stagger and restraint.
- Keep interactions fast and tactile, especially in calendars, seat selection, and booking review.

### Information architecture

Use a customer-first tab structure. A strong baseline is:

- Home
- Explore
- Bookings
- Wishlist
- Profile

Recommended route groups and screens:

- `(onboard)` for splash, value proposition, and onboarding
- `(auth)` for login, signup, OTP, password reset
- `(tabs)/home` for discovery feed and personalized recommendations
- `(tabs)/explore` for search results, filters, categories, destinations
- `tour/[id]` for the tour detail experience
- `booking/[id]` or `booking/create` for booking flows and checkout
- `booking/[id]/confirmation` for confirmation and receipt states
- `profile`, `profile/edit`, `settings`, `support`, `notifications`
- `my/bookings`, `my/reviews`, `my/disputes`, `my/wishlist`

### Required customer screens and flows

#### Discovery

- Personalized home feed with destination blocks, seasonal campaigns, recently viewed, and recommended tours.
- Explore screen with sticky filters, map/list toggle if feasible, and beautiful empty states.
- Rich search UX with recent searches, trending queries, and intelligent filter chips.

#### Tour details

- Full-bleed media hero.
- Compact sticky booking summary.
- Itinerary timeline for multi-day tours.
- Inclusions and exclusions.
- Medical requirements and luggage limit where present.
- Reviews and rating summary.
- Operator credibility surface: verification, operator info, response reputation if available.
- Expandable sections for policies, FAQs, pickup details, and terms.

#### Booking

- `BATCH`: choose departure, review departure and return dates, traveler details, final review.
- `SLOT`: choose date, then time slot, then travelers and checkout.
- `OPEN`: calendar with disabled blackouts, season boundaries, operating window guidance, capacity-aware selection.
- `PERMIT`: permit date and permit context with constrained capacity messaging.
- `ON_DEMAND`: enquiry flow with expected response timeline, group size, preferred dates, notes, and follow-up state.

#### Post-booking

- Booking timeline with status changes.
- Trip hub with itinerary snapshot, meeting point, payment summary, traveler details, support actions, and downloadable proof if available.
- Review submission after completion.
- Dispute or support path where needed.

### Cross-cutting mobile requirements

- Support deep links from shared tour URLs, operator pages, campaigns, notifications, and payment callbacks.
- Design a push notification and in-app inbox system for booking confirmations, reminders, status changes, cancellations, enquiry replies, and review prompts.
- Handle timezone-safe date and time formatting across departures, slots, cutoff hours, receipts, and trip timelines.
- Use currency and number formatting consistently for Indian and future multi-currency scenarios.
- Support graceful degraded use on flaky networks, including cached viewing for recently opened tours, bookings, and trip details.
- Include map and location affordances where useful for meeting points, pickup context, and destination exploration.
- Add share flows for tours, bookings, and trip details where appropriate.
- Keep all permissions explicit and minimal. Only request camera, media, notifications, or location access at the moment of need.

### Engineering expectations

- Keep domain types explicit and aligned with backend contracts.
- Prefer RTK Query for server data, cache tagging, invalidation, pagination, and optimistic updates.
- Use Redux slices only for app-level client state, auth state, or cross-feature UI state.
- Keep route components thin. Put feature logic in hooks, feature services, and typed selectors.
- Create reusable primitives for hero cards, stats rows, chips, sheets, banners, price blocks, and loading states.
- Build a tokenized design system for spacing, color, radius, typography, shadows, and motion timing.
- Support dark mode only if it reaches the same polish as light mode. Do not ship a weak afterthought dark theme.
- Handle errors, retries, empty states, rate limits, and offline or flaky network conditions gracefully.
- Use SecureStore for tokens and sensitive session data.
- Use performant images, pagination, memoized selectors where needed, and virtualized lists for heavy screens.
- Add product analytics hooks, attribution-friendly entry handling, crash reporting, and performance monitoring from the start.
- Use environment-aware configuration for local, staging, and production APIs, keys, and feature flags.
- Define a testing strategy: unit tests for formatting and hooks, integration coverage for booking flows, and smoke checks for auth, checkout, and trip hub.
- Document route structure, feature ownership, API boundaries, and key business rules so the app remains maintainable.

### Release readiness

- Prepare the app for EAS build profiles, OTA-safe changes, app icons, splash assets, and store-compliant metadata.
- Include privacy-conscious permission copy, session expiry handling, logout edge cases, and secure token refresh flows.
- Make sure every core screen has polished loading, empty, offline, and hard-error states before considering the app complete.

### Accessibility and UX details

- Support Dynamic Type where practical.
- Ensure touch targets are comfortable.
- Respect reduced motion settings when possible.
- Keep contrast high enough across text, overlays, and gradients.
- Make booking mode differences obvious to the user.
- Never leave the user unsure whether a tour is instantly bookable or enquiry-based.

### Product references in this workspace

- Use `safarify-fe/components/tour-detail/booking` as the booking flow reference.
- Use `safarify-fe/app/my`, `safarify-fe/app/account`, and `safarify-fe/app/tours` for customer feature scope.
- Respect the existing booking lifecycle and payment docs in the repository instead of inventing new business rules.

### Deliverables

Produce:

- the route structure
- feature folders and shared UI primitives
- screen implementations with polished loading, error, and empty states
- API integration using the current auth and RTK Query setup
- a clear theme/token system
- a motion system with reusable animation helpers
- enough mock and live-connected screens to demonstrate the end-to-end product feel

### Quality bar

The result should feel like a premium consumer travel product, not a CRUD wrapper around APIs. Prioritize clarity, emotional appeal, booking confidence, speed, and trust.
