# GlamGo Change Report (`CHANGEREPORT.md`)

> **Standing Workflow Policy:** Every prompt that modifies the repository appends a structured entry to `CHANGEREPORT.md` detailing every modified/added file, why it changed, and verified checks before pushing changes to GitHub.

---

## Prompt Entry — `2027-01-02`: Unified Accessible Sidebar & Responsive Drawer Across All Dashboards (Local)

**Objective & Timestamp:** Make the Admin Command Centre, Partner Studio (Specialist / Salon Owner / Product Seller), and My Account dashboard effortless and human-friendly with a proper sticky desktop sidebar, live quick-find search, grouped plain-English sections with icons & live count badges, and a smooth mobile slide-out drawer (`2027-01-02T00:42+05:30`). Kept **local** per GlamGo explicit-push policy.

### Modified Files
- `dashboards.css`: Replaced cramped mobile pill/select strips with a unified luxury dark-burgundy/gold `.dash-shell-v2` + `.dash-sidebar-v2` shell (`position: sticky; height: 100dvh` on desktop with independently scrollable grouped nav, pinned identity/search header, and pinned footer; smooth fixed slide-out drawer + blurred backdrop at `<=960px` with `z-index: 3600`), sticky `.dash-topbar-v2`, mobile `.dash-quick-strip`, and full-border active states (no side-tab accent bar).
- `src/app.js`: Added `state.dashDrawerOpen`, reusable `renderDashSidebar(...)` helper, `dash-drawer-open`/`dash-drawer-close` handlers, DOM-only `[data-sidebar-filter]` live search listener (preserves input focus), `Escape` + `Tab` focus-trap support, body scroll lock, and upgraded **all 3 panels** (`account()`, `partnerPage()`, `adminPage()`). Added inline role switcher inside Partner Studio sidebar for Admins/applicants, removed redundant `<select>` mobile navs and double mobile Stitch headers, and removed the dead duplicate `partner-tab` handler.

### Verification Results
- `npm run build` (`vite build`) — succeeded in **3.59s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2027-01-01`: Full Platform & Admin Suite Expansion (6 Modules — Premium Polish & Push)

**Objective & Timestamp:** Integrate all 6 major platform & Admin Console capabilities inspired by the shared reference walkthrough video with premium modern oxblood/gold UI polish across Backend and Web/Mobile-Web, then commit & push to `origin/release/54ba3db` (`2027-01-01T10:26+05:30`).

### Created / Modified Files
- `backend/app/models/admin.py`, `order.py`, `commerce.py`, `__init__.py`, `backend/app/core/database.py`: Added `DeletedUserAudit`, `BroadcastCampaign`, `SupportInquiry`, and `SiteSetting` models + portable DDL, plus `coupons.min_order_amount`, `coupons.description`, `coupons.expires_at`, and `seller_escrow_records.payout_reference` columns/migrations.
- `backend/app/services/email_service.py`: Added branded `EmailService.send_campaign_email()` reusing the Brevo/Resend/SMTP chain.
- `backend/app/api/v1/users.py`: Added `POST /users/me/delete-account` (`DELETE` confirmation, blocks admins, archives `DeletedUserAudit`, deactivates partner assets & push tokens, anonymizes user).
- `backend/app/api/v1/support.py` *(new)* & `api.py`: Added `POST /support/inquiries`, `GET /support/inquiries/my`, and `GET /cms/public`.
- `backend/app/api/v1/admin.py`: Added `DELETE /users/{id}`, `GET /users/deleted`, `GET /users/export` (CSV formula-injection safe), `GET /analytics` (`7–90d`), multi-channel `POST /notifications/broadcast` (`push` + `in_app` + `email` + `selected`/`professionals`/`salon_owners`/`sellers`/`guests`) + `GET /notifications/history`, Coupons CRUD (`GET`/`POST`/`PATCH`/`DELETE /coupons`), Payouts (`GET /payouts`, `POST /payouts/mature`, `POST /payouts/{id}/disburse`), Support Inbox (`GET`/`PATCH /inquiries`), and Site CMS (`GET`/`PUT /cms`). Updated `GET /governance`.
- `src/api.js`, `styles.css`, `src/app.js`: Added live CMS announcement banner (gold hairline + promo pill), self-service Delete Account Danger Zone, Support Ticket form + My Tickets preloaded inside `hydrateSession()`, and Admin Command Centre tabs for **Analytics** (dashed guide lines + hover-lift bars), **Users / Deleted Audit + CSV Export**, **3-Step Broadcast Studio** (dark lock-screen push mock + branded email live preview + campaign history), **Coupons**, **Payouts & Escrow**, **Support Inbox**, and **Site CMS**.
- `backend/tests/test_platform_admin_suite.py` *(new)*: Added 4 end-to-end integration tests covering all 6 modules.

### Verification Results
- `pytest backend/tests -q --tb=short` (all 15 files, temp SQLite DB) — **65 passed** (`ALL_PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **3.06s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2027-01-01`: One-Time Startup Location Prompt & CI/CD Green Fixes

**Objective & Timestamp:** Ask for location once on first startup and keep the saved location permanently until changed, plus fix the failing GitHub Actions CI/CD tests and harden Render keep-alive retries (`2027-01-01T01:40+05:30`).

### Modified Files
- `src/app.js`: Added `locationPrompted` state (`defaults` + hydration), ensured every explicit location setter (`requestLiveLocation(!silent)`, `switch-to-bengaluru`, `stitch-pick-city`, `location-set`, `#location-form`) persists `locationManuallySet = true` and `locationPrompted = true`, and added `maybePromptLocationOnce()` called 350ms after `init()`, `stitch-onboard-skip`, and `stitch-onboard-finish` (when entering `'landing'`).
- `backend/tests/test_audience_catalog.py`: Updated service audience lookup from `city=Mumbai` to `city=Bengaluru` and asserted `city=Mumbai` returns `[]`.
- `backend/tests/test_concierge.py`: Updated facial recommendation check to `Indiranagar, Bengaluru` and added a `Bandra West, Mumbai` assertion confirming the Bengaluru-only notice with no `book-home` action.
- `.github/workflows/production-ci.yml`: Added idempotent `ensure_phase13_schema_columns(engine)` and `ensure_performance_indexes(engine)` bootstrap right after `alembic upgrade head`; fixed `actions/setup-buildx-action@v3` → `docker/setup-buildx-action@v3` in `container-build`.
- `.github/workflows/keep-alive.yml`: Hardened Render cold-start tolerance to `timeout-minutes: 6` with **5 × 60s** curl attempts and `sleep 10`.

### Verification Results
- `pytest backend/tests -q --tb=short` (all 14 files, temp SQLite DB) — **61 passed** (`ALL_PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **7.14s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2027-01-01`: Fix Repeated Logouts & Silent GPS Location Overwrite (Local)

**Objective & Timestamp:** Fix repeated unexpected sign-outs during cold starts/token refreshes and stop silent geolocation from resetting the user's location away from Bengaluru (`2027-01-01T01:30+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` (not yet committed/pushed).

### Modified Files
- `backend/app/core/config.py`: Extended `ACCESS_TOKEN_EXPIRE_MINUTES` from `30` → `1440` (24 hours) and `REFRESH_TOKEN_EXPIRE_DAYS` from `30` → `90` (90 days) to drastically reduce refresh churn on cold starts.
- `src/api.js`: Added single-flight `refreshAccessTokenSingleFlight()` returning `{ status: 'ok' | 'invalid' | 'transient' }` with cold-start retry; preserved tokens on `429`/`5xx`/HTML wake/network errors; tagged HTTP errors with `status` and genuine expired/rejected refresh sessions with `authInvalid = true`; reused the shared helper inside `apiUploadPartnerFile()`.
- `src/app.js`:
  - Changed default location from `'Bandra West, Mumbai'` → `'Indiranagar, Bengaluru'` (`locationCity: 'Bengaluru'`, `locationManuallySet: false`) and updated `AREA_COORDS.mumbai` fallbacks in map/location handlers to `AREA_COORDS.bengaluru`.
  - Migrated returning users still on the old Mumbai default (`!saved.locationManuallySet`) to Bengaluru and preserved manual picks via `locationManuallySet = true`.
  - Removed automatic `requestLiveLocation({ silent: true })` from `init()` so GPS only runs when the user explicitly clicks **"Use live location"**.
  - Updated initial `signedIn` check to include refresh tokens, persisted account state after `hydrateSession()` succeeds, and restricted auto-logout strictly to `sessionErr?.authInvalid === true` (or `401` with no refresh token and non-network error).
- `backend/tests/test_qa_remediation.py`: Added `test_token_lifetimes_and_refresh_rotation()`.

### Verification Results
- `pytest backend/tests/test_qa_remediation.py backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` (temp SQLite DB) — **20 passed** (`PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **2.61s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-31`: Final Production Audit & Remediation (Waves 1–6)

**Objective & Timestamp:** Execute the complete 6-wave GlamGo Final Production Audit & Remediation Plan across Backend and Web/Mobile-Web, verify all suites, and prepare commit/push to `origin/release/54ba3db` (`2026-12-31T03:25+05:30`).

### Modified Files (Backend + Web)
- **Models & Migrations:**
  - `backend/app/models/catalog.py`: Added `Salon.is_active` (`Boolean`, default `True`, non-null).
  - `backend/app/models/booking.py`: Added `Booking.arrival_verified_at` (`DateTime`, nullable).
  - `backend/app/models/user.py`: Added `WhatsAppLoginChallenge.failure_reason` (`String(255)`, nullable) and documented `rejected` status.
  - `backend/app/core/database.py`: Added startup migrations/DDL for `salons.is_active`, `bookings.arrival_verified_at`, and `whatsapp_login_challenges.failure_reason`; removed duplicate `CREATE TABLE whatsapp_login_challenges` block.
- **Uploads, Live Catalog Hygiene & Bengaluru-Only Parity:**
  - `backend/app/services/catalog_hygiene.py`: Soft-deactivated blocked salons with bookings, unverified Admin-owned `ProfessionalProfile`s & their custom services (`ps-4-*`), forced all active at-home services (`salon_id IS NULL`) to `"Bengaluru"`, and backfilled `PartnerUpload.is_public = True` for public catalog-referenced uploads.
  - `backend/app/api/v1/salons.py`, `services.py`, `products.py`, `professionals.py`, `api.py`: Filtered `is_active == True` / `is_verified == True`, overlaid live review stats onto `menu_services` and professionals (cache key `v4`), and delegated catalog endpoints cleanly.
  - `backend/app/api/v1/concierge.py` & `backend/app/services/ai_concierge_service.py`: Filtered inactive/test catalog entries from AI Concierge responses.
- **Commerce, Multi-Variant Stock, Wallet Credits, Cancellations & Bookings:**
  - `backend/app/schemas/catalog.py` *(fixed missing `Field` import during verification)*, `partner.py`, `order.py`: Enforced `price > 0`, `old >= 0`, `stock >= 0`; added optional `variant_name` on `SellerStockUpdate` and `apply_wallet_credit` / `wallet_credit_applied` on order schemas.
  - `backend/app/api/v1/orders.py`: Exposed `wallet_credit_applied`, prioritized default address, forwarded `apply_wallet_credit`, and added `POST /api/v1/orders/{order_id}/cancel`.
  - `backend/app/services/commerce_service.py`: Added centralized `CommerceService.cancel_order()` (atomic restock + audit log + escrow `CLAWBACK_REFUND` + wallet restore + `refund_pending` + cache invalidation + push via `PushService` import); split return refunds across gateway + wallet credits and handled 100% wallet-paid returns (`gateway_refund_paise <= 0`) directly with escrow reversal and `refund_status = "WALLET_CREDITED"` (no HTTP 400); restored `wallet_credit_applied` on reservation expiry.
  - `backend/app/api/v1/bookings.py`: Validated booking `type`, isolated `type="salon"` staff checks strictly to salon scope, blocked salon menu services from home booking, filtered home auto-dispatch to verified Bengaluru specialists, redacted `arrival_otp` for non-customers, blocked status mutations on terminal (`COMPLETED`/`CANCELLED`) bookings, set `refund_pending` on paid cancel, and made `verify-arrival-otp` idempotent.
  - `backend/app/api/v1/partners.py`: Expanded `PUBLIC_UPLOAD_CATEGORIES` (`product_image`, `product_photo`, `service_image`, `service_photo`, `profile_photo`, `catalog_image`), fixed `services_count` `0` fallback, scoped seller overview/orders to `SubOrder.seller_id`, restricted `POST /partners/apply` to `CUSTOMER`, invalidated catalog cache on pro service edits, forced `"Bengaluru"` on custom pro services, replaced `./assets/...` fallbacks with HTTPS URLs, deduplicated variants, fixed `PATCH /seller/products/{id}/stock` (targeted `variant_name` or even `divmod` distribution), preserved `payload.stock` on `add_seller_variant`, routed cancel through `CommerceService.cancel_order`, and fixed `get_partner_financials`.
- **Auth Security, Admin Governance & Reviews:**
  - `backend/app/api/v1/auth.py` & `users.py`: Blocked deactivated users from bypassing suspension via Mobile OTP/WhatsApp using normalized 10-digit phone lookup across all users; enforced phone uniqueness; marked ambiguous/admin/inactive WhatsApp challenges `"rejected"` with `failure_reason`; namespaced OTP hashes (`sms:` vs `email:`); cleared prior `is_default` flags when adding a new default address.
  - `backend/app/api/v1/admin.py`: Soft-deactivated salons with bookings, added `_deactivate_partner_assets()` on user suspend/role change, added Pune/Hyderabad/Chennai/Kolkata coords, seeded salons with `reviews=0`, sent push notifications on draft approve/reject, and delegated `admin_cancel_order` to `CommerceService.cancel_order`.
  - `backend/app/api/v1/reviews.py`: Added `RateLimiter(10, 300)`, supported `item_type="professional"`, validated target existence (`404`), enforced 1 review per `(user_id, item_type, item_id)` via upsert, and recomputed live aggregates.
- **Web / Mobile-Web & Tests:**
  - `src/mobile/stitchScreens.js`: Added Bengaluru-only guard + `Switch to Bengaluru` CTA in `renderStitchServiceDetail`.
  - `src/api.js` & `src/app.js`: Added `apiCancelOrder()`, `Cancel order` tracking action, automatic `/auth/me` refresh + `Open Partner Studio` CTA on `APPROVED` drafts, and WhatsApp `rejected` status handling.
  - `backend/tests/test_whatsapp_login.py` & `backend/tests/test_qa_remediation.py`: Updated admin rejection test, added deactivated-user bypass test, and added 6 Wave 1–5 regression tests (fixed test fixture `SellerEscrowRecord`/`SubOrder` kwargs and `db.expire_all()`).

### Verification Results
- `pytest backend/tests/test_qa_remediation.py backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` (temp SQLite DB inside `branch-release-54ba3db`) — **18 passed, 1 failed** (wallet-only return `NameError: sub`), followed by `sub -> suborder` fix and `-k test_wallet_only_return_approval_credits_wallet_without_400`: **1 passed** (`PYTEST_SINGLE_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **4.01s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-27`: 6-Section Specialist & Product Seller Onboarding + Push & Live Release

**Objective & Timestamp:** Upgrade Specialist (at-home beauty professional) and Product Seller (beauty brand / authorised distributor) registration from the legacy 7-field form to structured 6-section onboarding flows matching the Salon Owner onboarding quality across backend, web, and Admin Application Inspector, plus commit & push all pending QA, WhatsApp 1-tap login, and onboarding changes to `origin/release/54ba3db` (`2026-12-27T21:55+05:30`).

### Modified / Added Files
- `backend/app/schemas/partner.py`: Added 6-section `SpecialistRegistrationPayload` (Personal & KYC, Skills & Experience, Service Areas & Availability, Kit & Portfolio, Payment Details, Hygiene Pledge) and `SellerRegistrationPayload` (Business & Owner, Tax & Brand Authenticity with mandatory Brand Authorisation Letter for Authorised Distributors and PAN format validation, Warehouse & Pickup, Catalog & Ops, Policies with mandatory 7-day escrow return acceptance, Payment Details, Authenticity Pledge), preserving backward compatibility with legacy fields on `PartnerApplicationCreate`.
- `backend/app/api/v1/partners.py`: Added public upload categories (`specialist_photo`, `specialist_portfolio`, `seller_logo`, `seller_catalog_sample`) while keeping KYC/ID/GST/brand-auth/license/bank proofs private; extracted shared `_verify_upload_ownership()` helper; persisted structured `application_data_json` and rich summary descriptions on `POST /api/v1/partners/apply`.
- `backend/app/api/v1/admin.py`: Imported `Availability`; upgraded `approve_partner_draft()` to auto-populate `ProfessionalProfile` (`name`, `audience`, `city`, `area`, `specialty`, `experience`, `price`, `img` from uploaded profile photo) and seed `Availability` working days when approving structured Specialist applications; set fallback `reviews=0`.
- `backend/tests/test_qa_remediation.py`: Added `test_specialist_structured_application_and_approval` and `test_seller_structured_application_validation_and_persistence`.
- `src/app.js`: Added 6-section `renderSpecialistRegistrationForm()` and `renderSellerRegistrationForm()` using shared `.salon-reg-*` styles and scoped upload/remove helpers (`formScope`), wired input/change/toggle/submit handlers, and upgraded `renderAdminSalonAppDetail()` to render Salon, Specialist, and Product Seller structured applications with masked bank accounts and clickable document previews.

### Verification Results
- `npm run build` (`vite build`) — succeeded in **2.16s** (`BUILD_EXIT=0`).
- `pytest backend/tests/test_qa_remediation.py backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` (run inside `branch-release-54ba3db` with initialized temp SQLite DB) — **13 passed** (`PYTEST_EXIT=0`).

---

## Prompt Entry — `2026-12-27`: Live Review Count Sync (#8) & Push Token Deduplication (#9)

**Objective & Timestamp:** Eliminate stale review-count vs `"No reviews yet"` contradictions (e.g., Apex Barber & Spa showing `196 reviews`) and deduplicate Expo push tokens per user (`2026-12-27T21:24+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md`.

### Modified Files
- `backend/app/api/v1/salons.py`, `backend/app/api/v1/services.py`, `backend/app/api/v1/products.py`: Aggregated real live review counts & averages from the `reviews` table via grouped queries (returning `0` when no written reviews exist).
- `backend/app/api/v1/reviews.py`: On `POST /api/v1/reviews`, recomputed & persisted live `reviews` count and average `rating` on the target `Salon`/`Service`/`Product` and invalidated catalog cache.
- `backend/app/services/push_service.py`: Deduplicated active push tokens via `dict.fromkeys()` inside `notify_user_async()`.
- `src/app.js` & `src/mobile/stitchScreens.js`: Derived salon review count from live loaded reviews when available, hid hardcoded `126`/`120`/`86` fallbacks, and only rendered `(N reviews)` when count > 0. Updated empty state copy to `"No reviews yet — be the first to share your experience."`.
- `backend/tests/test_qa_remediation.py`: Added `test_salon_review_counts_match_real_reviews()`.

### Verification Results
- `pytest backend/tests/test_qa_remediation.py backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` — **11 passed** (`PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **2.08s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-27`: QA Remediation (All 7 Meeting Issues — Backend + Web)

**Objective & Timestamp:** Fix all 7 reported QA issues across Bengaluru-only enforcement, AI Concierge city awareness, floating dock overlap on `Save service`, missing seller listings for `b2`/`b3`/`b6` (`Barrier Repair Moisturiser` stock-sum drift), disabling `Place order` on inventory warnings, visible Partner Registration Basic Details labels, and consistent checkout/payment typography (`2026-12-27T21:10+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md`.

### Created / Modified Files
- `backend/app/models/catalog.py`, `backend/app/schemas/catalog.py`, `backend/app/core/database.py`, `backend/app/services/seed_service.py`: Restricted default & seeded at-home `service_cities` to `"Bengaluru"` and repaired missing active product `SellerListing` rows during seeding.
- `backend/app/services/commerce_service.py`: Added `repair_missing_product_listings()` (handles legacy stock-sum drift such as `b2` `stock=97` vs `50+50=100` without inventing stock) and invoked it as a self-heal inside `_resolve_reservation_line()` before raising `404 No active seller listing`.
- `backend/app/services/catalog_hygiene.py` & `backend/app/main.py`: Added and wired `reconcile_live_catalog_integrity()` on startup housekeeping to restrict seeded at-home services to Bengaluru and repair active products missing `SellerListing` rows (`b2`, `b3`, `b6`).
- `backend/app/services/ai_concierge_service.py` & `backend/app/api/v1/concierge.py`: Added `detect_mentioned_city()`, defaulted city to `"Bengaluru"`, strictly excluded at-home services & `book-home`/`service-detail` actions for non-Bengaluru cities in both Gemini context/validators and fallback responses, and offered `Switch to Bengaluru`, `Beauty Store`, and WhatsApp instead.
- `backend/tests/test_qa_remediation.py` *(new)*: Verified startup integrity reconciliation, `b2` listing auto-repair/self-heal on `reserve_inventory`, and AI Concierge blocking `"facial in Mumbai"` while allowing Bengaluru.
- `src/app.js` & `src/mobile/stitchScreens.js`: Enforced Bengaluru-only in `isServiceAvailableInCity`/`isProAvailableInCity` & `serviceDetail()` (shows switch-to-Bengaluru CTA), updated `buildLocalAiReply()`, toggled `body.is-detail-view`, disabled `place-order` on `resError` (both desktop & mobile checkout + click guard), and added visible `Email address *` label + required stars + `Bengaluru` default city in `#partner-apply-form`.
- `styles.css` & `src/styles/stitch-mobile.css`: Moved `.floating-concierge-dock` to bottom-left on desktop detail views (above sticky bars on mobile) with `.detail-page` bottom padding so `Save service` is never covered, and enforced consistent `var(--sans)` + `tabular-nums` across checkout/payment controls & totals.

### Verification Results
- `pytest backend/tests/test_qa_remediation.py backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` — **10 passed** (`PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **2.86s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-27`: Replace Mobile SMS OTP with ₹0 1-Tap WhatsApp Login (Backend + Web)

**Objective & Timestamp:** Remove the Mobile SMS OTP login UI from desktop & mobile web and replace it with ₹0 1-Tap WhatsApp Login backed by Meta's official WhatsApp Cloud API incoming webhook (`2026-12-27T20:34+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md`.

### Created / Modified Files
- `backend/app/core/config.py`: Added optional `WHATSAPP_LOGIN_NUMBER`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, and `WHATSAPP_PHONE_NUMBER_ID` settings (empty defaults for safe unconfigured boot).
- `backend/app/models/user.py` & `backend/app/models/__init__.py`: Added and exported `WhatsAppLoginChallenge` model (`whatsapp_login_challenges`).
- `backend/app/core/database.py`: Added portable `CREATE TABLE IF NOT EXISTS whatsapp_login_challenges` migration and `idx_wa_login_session` / `idx_wa_login_code` indexes.
- `backend/app/api/v1/auth.py`: Added `GET /whatsapp/config`, `POST /whatsapp/start`, `GET /whatsapp/webhook`, `POST /whatsapp/webhook` (HMAC-SHA256 `X-Hub-Signature-256` verification, auto-provisions customers using WhatsApp profile name, blocks admin accounts, optional confirmation reply), and single-use `GET /whatsapp/status/{session_id}`. Kept legacy `/otp/request` and `/otp/verify` intact for backward compatibility.
- `backend/tests/test_whatsapp_login.py` *(new)*: Verified unconfigured `503` guard, webhook GET token validation, HMAC-SHA256 POST signature check, customer provisioning + `/auth/me` JWT check, single-use expiry, and admin protection.
- `src/api.js`: Added `/auth/whatsapp/` to non-refreshable auth prefixes and exported `apiGetWhatsAppLoginConfig`, `apiStartWhatsAppLogin`, and `apiPollWhatsAppLoginStatus`.
- `src/app.js` & `src/mobile/stitchScreens.js`: Removed `Mobile OTP` tab and forms from desktop & mobile web auth; replaced with `WhatsApp` tab featuring unconfigured fallback to Email OTP, `wa.me` deep-link + `GLAM-XXXXXX` code card, and automatic 2s/focus polling sign-in hydration.

### Verification Results
- `pytest backend/tests/test_whatsapp_login.py backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` — **8 passed** (`PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **5.17s** (`WEB_BUILD_EXIT=0`).
- `Select-String -Path "src\app.js","src\mobile\stitchScreens.js" -Pattern "Mobile OTP"` — **0 matches**.

---

## Prompt Entry — `2026-12-27`: Fast Non-Blocking Backend Cold Boot & Live Web "Get App" Modal

**Objective & Timestamp:** Dramatically reduce Render cold-boot time by moving idempotent startup schema/index/hygiene queries off the synchronous lifespan path, and wire up the Web "Get App" modal with the live direct Android APK link, real scannable QR code, WhatsApp share, Copy Link, and iPhone Home Screen guide (`2026-12-27T02:41+05:30`). Committed & pushed to `origin/release/54ba3db` on explicit user instruction (`2026-12-27T02:51+05:30`).

### Modified Files
- `backend/app/main.py`: Moved `_run_startup_housekeeping()` (DB schema/index checks + catalog hygiene + Redis check) to an async background thread in production (`asyncio.to_thread`) while preserving synchronous execution under `PYTEST_CURRENT_TEST`, and delayed initial booking-expiry loop run by 20s so `/health/live` answers immediately on Render cold wake.
- `src/components/appDownload.js`: Wired default Android direct APK (`https://xjtq9walqwqyxlfn.public.blob.vercel-storage.com/GlamGo-RN.apk?download=1`), branded download page (`https://glamgo-4c1a4.web.app/`), real 25×25 vector QR SVG, WhatsApp Share + Copy App Link buttons, and iPhone / iOS guide action.
- `src/app.js` & `styles.css`: Added `app-copy-link` clipboard handler, inline iOS Safari Home Screen guide on `app-store-click`, and clean modal button/QR styles.

### Verification Results
- `npm run build` (`vite build`) — succeeded in **4.09s** (`WEB_BUILD_EXIT=0`).
- `pytest backend/tests/test_admin_governance.py backend/tests/test_scaling_and_telemetry.py -q` — **7 passed** (`PYTEST_EXIT=0`).

---

## Prompt Entry — `2026-12-26`: Persistent Login Fix (Web `/auth/me` Refresh & 30-Day Refresh Token)

**Objective & Timestamp:** Fix the same `/auth/me` token-refresh gap on the Web client and extend `REFRESH_TOKEN_EXPIRE_DAYS` from `7` to `30` days (`2026-12-26T21:47+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md`.

### Modified Files
- `src/api.js`: Allowed automatic `401` token refresh on `/auth/me` (skipping only login/register/refresh/otp/password-reset & `/payments/`).
- `backend/app/core/config.py`: Extended `REFRESH_TOKEN_EXPIRE_DAYS` from `7` to `30` (keeping 30-min short-lived access tokens).

---

## Prompt Entry — `2026-12-26`: Keep-Alive Workflow Retry Hardening

**Objective & Timestamp:** Harden `.github/workflows/keep-alive.yml` to run every 10 minutes with 3 progressive `curl` attempts (`45s` timeout each) after Run `#51940901604` failed on a single cold-start ping (`2026-12-26T21:44+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md`.

### Modified Files
- `.github/workflows/keep-alive.yml`: Tightened schedule to `*/10 * * * *` and replaced single retry with a 3-attempt loop.

---

## Prompt Entry — `2026-12-26`: Admin Command Centre Upgrade & RBAC Governance Guardrails (Web + Backend)

**Objective & Timestamp:** Upgrade the Web Admin Command Centre and backend admin APIs with full operational visibility, unified catalog moderation, safe cancellations, push broadcast, diagnostics, and strict RBAC guardrails (`2026-12-26T13:38+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` until explicit push approval.

### Created / Modified Files
- `backend/app/api/v1/admin.py`: Blocked modifying other `UserRole.ADMIN` accounts and blocked dashboard promotion to `admin`; exposed `payment_status` on `/admin/bookings` (still never exposing `arrival_otp`); added `GET /admin/catalog`, `PATCH /admin/bookings/{booking_id}/cancel`, `PATCH /admin/orders/{order_id}/cancel`, and `GET /admin/governance`.
- `backend/tests/test_admin_governance.py` *(new)*: Verified RBAC 403s for non-admins, admin self/peer/escalation protections, `arrival_otp` omission, unified catalog + governance manifests, and safe booking/order cancellation rules + audit logging.
- `src/api.js`: Added `apiGetAdminCatalog`, `apiUpdateCatalogAudience`, `apiDeleteCatalogItem`, `apiAdminCancelBooking`, `apiAdminCancelOrder`, `apiGetAdminPushStats`, `apiSendAdminBroadcast`, `apiGetAdminTelemetrySummary`, and `apiGetAdminGovernance`.
- `src/app.js`: Upgraded `loadAdminData()` and `adminPage()` with grouped sidebar (`Command`, `Moderation & Catalog`, `Operations`, `Governance`), vertical GMV KPIs, quick actions, unified 4-vertical `Catalog` tab, `Broadcast` tab, `Diagnostics` tab, `Rights & Guardrails` tab, booking/order status filters & safe cancellations, protected admin UI locks, and read-only audit log notice.
- `dashboards.css`: Added clean styles for grouped nav headers, quick actions, vertical GMV cards, status badges (`badge-pending`, `badge-cancelled`, `badge-protected`, `badge-in_transit`), governance grid, broadcast form, and funnel rows.

### Verification Results
- `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests/test_admin_governance.py -q` — **1 passed** (`GOV_EXIT=0`, plus 47 existing tests passed earlier = **48/48 passed**).
- `npm run build` (`vite build`) — succeeded in **2.52s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-26`: Audit Fixes — Default Address City & Dialect-Aware Telemetry Window

**Objective & Timestamp:** Fix two small backend edge cases found during the full-codebase audit (`2026-12-26T12:22+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` until explicit push approval.

### Modified Files
- `backend/app/api/v1/users.py`: Changed fallback default city in `POST /users/addresses` from `"Mumbai"` to `"Bengaluru"` to match GlamGo's primary launch city.
- `backend/app/api/v1/telemetry.py`: Made `since` window timestamp in `GET /telemetry/summary` timezone-aware UTC on PostgreSQL and naive UTC only on SQLite.

### Verification Results
- `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests -q` — **47 passed, 0 failed** (`39.83s`, `PYTEST_EXIT=0`).
- `npm run build` (`vite build`) — succeeded in **2.89s** (`WEB_BUILD_EXIT=0`).

---

## Prompt Entry — `2026-12-26`: Guest Push Token Support & Admin Broadcast Push Notifications

**Objective & Timestamp:** Allow both signed-in and guest devices to register Expo Push tokens and add admin-only broadcast notification & device-stats APIs (`2026-12-26T12:04+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` until explicit push approval.

### Modified Files
- `backend/app/models/telemetry.py` & `backend/app/core/database.py`: Made `device_push_tokens.user_id` nullable so guest app installs can receive general broadcasts (added idempotent PostgreSQL `ALTER TABLE ... DROP NOT NULL`).
- `backend/app/api/v1/users.py`: Updated `POST /users/push-tokens` to support optional auth (guest or signed-in), validate Expo token format (`ExponentPushToken[` / `ExpoPushToken[`), and rate-limit at `30 req / min`.
- `backend/app/services/push_service.py`: Added `PushService.send_tokens_sync()` to send Expo Push notifications in chunks of 100 with delivery counters and automatic deactivation of `DeviceNotRegistered` tokens.
- `backend/app/api/v1/admin.py`: Added `GET /admin/notifications/stats` and `POST /admin/notifications/broadcast` (targets `all`, `customers`, `partners`, or `email`, creates in-app `Notification` rows, logs `BROADCAST_NOTIFICATION` audit entry, and dispatches FCM/Expo push).
- `backend/tests/test_scaling_and_telemetry.py`: Added `test_guest_push_token_and_admin_broadcast`.

### Verification Results
- `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests -q` — **47 passed, 0 failed** (`38.39s`, `PYTEST_EXIT=0`).

---

## Prompt Entry — `2026-12-26`: Zero-Cost (₹0) Scaling, Keep-Alive Cron, DB Indexes, Upload ETag Caching, Expo Push & Telemetry

**Objective & Timestamp:** Implement all zero-cost scaling, resilience, push notification, and diagnostics upgrades across the shared FastAPI backend (`Render` + `Neon PostgreSQL`), GitHub Actions, and Web frontend (`Vercel`) in `branch-release-54ba3db` (`2026-12-26T09:58+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` until explicit push approval.

### Created / Modified Files
- `.github/workflows/keep-alive.yml` *(new)*: Free GitHub Actions cron (`*/14 * * * *` — 24/7 every 14 minutes) pinging `/health/live` with retry to prevent Render free-tier sleep at ₹0 cost.
- `.github/workflows/production-ci.yml`: Added `release/54ba3db` to CI branches and fixed pytest directory path to `backend/tests/`.
- `backend/app/models/telemetry.py` *(new)* & `backend/app/models/__init__.py`: Added `DevicePushToken` (`device_push_tokens`) and `AppTelemetryEvent` (`app_telemetry_events`) models.
- `backend/app/core/database.py`: Added idempotent DDL for `device_push_tokens` & `app_telemetry_events` and `ensure_performance_indexes()` creating 10 hot-path composite/lookup indexes on PostgreSQL and SQLite.
- `backend/app/main.py`: Invoked `ensure_performance_indexes(engine)` during FastAPI startup `lifespan`.
- `backend/app/api/v1/auth.py`: Added strict `otp_request_limiter` (`5 req / 10 min`) on `/otp/request`, `/otp/email/request`, and `/password-reset/request` to protect the free Brevo quota; replaced full-table user scans in mobile OTP request/verify with indexed SQL `LIKE` pre-filtering on last 4 digits.
- `backend/app/api/v1/partners.py`: Added `ETag`, `Cache-Control` (`public, max-age=31536000, immutable` for public media / `private, max-age=300` for KYC docs), and `304 Not Modified` handling to `GET /api/v1/partners/uploads/{upload_id}`; wired non-blocking Expo Push notifications on partner booking/order status updates.
- `backend/app/services/push_service.py` *(new)*: Non-blocking free Expo Push Service dispatcher (`exp.host/--/api/v2/push/send`) with automatic deactivation of `DeviceNotRegistered` tokens and pytest guard.
- `backend/app/api/v1/users.py`: Added `POST/DELETE /users/push-tokens`, `PATCH /users/notifications/read-all`, and `PATCH /users/notifications/{notification_id}/read`.
- `backend/app/api/v1/bookings.py` & `backend/app/services/commerce_service.py`: Fired `PushService.notify_user_async(...)` on committed booking/order lifecycle events.
- `backend/app/api/v1/telemetry.py` *(new)* & `backend/app/api/v1/api.py`: Added rate-limited `POST /telemetry/events` (sanitizing sensitive keys) and admin-only `GET /telemetry/summary?days=7`.
- `src/api.js`, `src/mobile/stitchScreens.js`, `src/app.js`: Added `apiMarkAllNotificationsRead()`, `apiSendTelemetryEvent()`, throttled global `error`/`unhandledrejection` telemetry reporter, `Mark all read` button in desktop & mobile notifications views, and funnel tracking on completed bookings/orders.
- `backend/tests/test_scaling_and_telemetry.py` *(new)*: Added 5 tests verifying idempotent indexes, upload ETag/`304`, strict OTP `429` rate limiting, push token registration + mark-all-read, and telemetry sanitization + admin RBAC.

### Verification Results
- **Backend Test Suite:** `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests -q` — **46 passed, 0 failed** (`43.24s`, `PYTEST_EXIT=0`).
- **Web Production Build:** `npm run build` — **succeeded** (`2.08s`, `dist/assets/index-Bq8y5XWj.js`, `BUILD_EXIT=0`).
- **Git Policy:** Kept local on `release/54ba3db` (no commit or push performed).

---

## Prompt Entry — `2026-12-26`: Backend Catalog Hygiene, Admin DELETE Endpoint & Web Cold-Start Wake-Up Resilience

**Objective & Timestamp:** Sync the backend catalog cleanup and cold-start resilience improvements directly into the shared FastAPI backend (`Render` + `Neon PostgreSQL`) and Web frontend (`Vercel`) in `branch-release-54ba3db` (`2026-12-26T09:28+05:30`). Kept **local** on `release/54ba3db` per `glamgo-push-policy.md` until explicit push approval.

### Created / Modified Files
- `backend/app/services/catalog_hygiene.py` *(new)*:
  - Added exact constants for the 8 known test/junk catalog entries (`b1795616802711`, `b1795344489468`, `sal-4cf193`, `sal-633f7d`, `sal-a074bf`, professionals `4`, `204`, `205`).
  - Added `is_known_test_catalog_entry()` (matching exact IDs and junk signatures without breaking normal pytest fixtures) and safe, idempotent `purge_known_test_catalog_entries(db)` (deactivating products & seller listings and deleting when unreferenced by `OrderItem`, deleting unreferenced test salons, un-verifying test professionals while preserving User/Booking FKs, and invalidating catalog cache).
- `backend/app/main.py`: Invoked `purge_known_test_catalog_entries(hygiene_db)` safely inside `lifespan` startup right after `ensure_phase13_schema_columns(engine)`.
- `backend/app/api/v1/products.py`, `backend/app/api/v1/salons.py`, `backend/app/api/v1/professionals.py`, `backend/app/api/v1/services.py`: Filtered out known test entries via `is_known_test_catalog_entry()` and bumped Redis cache keys (`products:v4`, `salons:v5`, `professionals:v3`, `services:v3`).
- `backend/app/api/v1/api.py`: Also applied `is_known_test_catalog_entry()` and cache-key bumps (`services:v5`, `professionals:v4`) to `catalog_router`'s inline `/catalog/services` and `/catalog/professionals` handlers so all alias routes stay clean.
- `backend/app/api/v1/admin.py`: Added `DELETE /api/v1/admin/catalog/{kind}/{item_id}` (admin-only, audit-logged via `log_admin_action`, invalidates catalog cache) with safe deactivation/hard-delete rules and `409 Conflict` for salons with existing bookings.
- `src/api.js`: Raised `DEFAULT_API_TIMEOUT_MS` to `65000ms`, added single-flight `ensureBackendAwake()` hitting `/health/live` with a 10-minute warm window, added polite single GET retry after `3500ms` on `429`/`502`/`503`/`504`, added HTML interstitial detection returning a friendly wake-up error, and tracked `lastWarmAt` on successful API responses.
- `backend/tests/test_catalog_hygiene.py` *(new)*: Added pytest coverage for `is_known_test_catalog_entry`, idempotent `purge_known_test_catalog_entries`, public catalog filtering (including `/catalog/professionals`), and admin `DELETE /api/v1/admin/catalog/{kind}/{item_id}` auth/behavior.

### Verification Results
- **Backend Test Suite:** `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests -q` — **41 passed, 0 failed** (`22.51s`, `PYTEST_EXIT=0`).
- **Web Production Build:** `npm run build` — **succeeded** (`4.12s`, `dist/assets/index-D38PmkY6.js`, `BUILD_EXIT=0`).
- **Git Policy:** Kept local on `release/54ba3db` (no commit or push performed).

---

## Prompt Entry — `2026-12-24`: Full Desktop Web & Mobile App Parity for All 12 Fixes

**Objective & Timestamp:** Ensure all 12 fixes work seamlessly across both **Desktop Web (`1280×800`)**, **Mobile Web**, and the **Capacitor Android App** (`2026-12-24T03:59+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/app.js`:
  - Added animated `.gg-spinner` and `role="status" aria-live="polite"` to `catalogLoadingState` for desktop catalog loading panels.
  - Extracted shared `renderSupportChannelsHtml()` and added a guest-accessible `state.modal === 'support'` modal so clicking **Customer support** in the desktop footer or mobile Profile Hub while logged out shows full contact details (`+91 63608 49512`, WhatsApp, `care@glamgo.in`, `8:00 AM – 9:00 PM IST`, Indiranagar Bengaluru HQ) immediately without hitting a login wall.
  - Changed `isSearchLoading` in `state.modal === 'search'` from `searchable.length === 0` to `matched.length === 0` so typing a query while any catalog feed is still loading shows the spinner rather than flashing `"No matches"`.
- `src/mobile/stitchViews.js`:
  - Changed Profile Hub `Customer Support & Help` button from `data-action="account-tab" data-id="Customer support"` to `data-action="support"` so logged-out guests open the contact modal immediately.
- `public-landing.css`:
  - Updated `.public-header` to `min-height: 76px; height: auto;` with `padding-top: calc(10px + var(--safe-area-inset-top, env(safe-area-inset-top, 0px)))` so the brand logo clears device status bars on notched mobile web browsers and WebViews.
- `styles.css`:
  - Added warm cream fallback backgrounds (`background: var(--cream);`) on desktop image containers (`.product-photo`, `.salon-photo`, `.card-media`, `.hero-photo`, `.category-art`, `.experience-photo`, `.pro-photo`).
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt (`8,850,883` bytes), verified via `apksigner`, and stream-installed + launched on `10BE5424Y4000E3` (`I2220`).

### Verification Results
- **Automated Tests:** `node --test tests/*.test.mjs` — **11 passed, 0 failed** (`209.5ms`).
- **Vite Build:** `npm run build` (`2.98s`, `dist/assets/index-DyXLe6Mc.js`).
- **Desktop Web Verification (`http://127.0.0.1:5173/`, `1280×800`):** Verified zero inner border on focused `#global-search`, `Showing 9 of 21 results` -> `View all 21 results`, desktop `.ai-chat-drawer` zero background refresh/scroll + preserved draft `"desktop draft note"` across live AI reply + clean mid-response `New` abort/reset, desktop Forgot Password 6-digit reset screen (**0 console errors**, `maxlength="6"` truncating `"1234567890"` -> `"123456"`, 30s countdown on `#otp-resend-btn`), guest footer `Customer support` modal with zero login wall, and all desktop image frames loaded (`19/19` Shop, `13/13` Salons, `23/23` At Home). Viewport restored to `390×844`.
- **Android Build & Deploy:** `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `2m 10s`), `apksigner.bat verify --print-certs GlamGo-tester.apk` (`CN=GlamGo Tester`).

---

## Prompt Entry — `2026-12-24`: 12-Point Mobile & Web Polish (Search, Logo Safe-Area, AI Chat, OTP/Reset, Support & Image Fallback)

**Objective & Timestamp:** Resolve all 12 reported UX & reliability issues across the GlamGo mobile app and web frontend (`2026-12-24T03:50+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files & Fixes
1. **Search Bar Inner Rectangle (`styles.css`, `src/styles/stitch-mobile.css`):** Removed inner focus outline, border, and box-shadow on `.search-input input` / `.st-search-pill-main` and moved the clean focus ring exclusively to `.search-input:focus-within` / `.st-search-pill:focus-within`.
2. **Brand Logo Status Bar Clearance (`src/styles/stitch-mobile.css`, `src/mobile/native.js`):** Added `StatusBar.setOverlaysWebView({ overlay: false })`, Android 15/16 edge-to-edge safe-top fallback probe (`ensureAndroidSafeTopFallback`), `top: 0` with `padding-top: calc(12px + var(--st-safe-top))` on `.st-topbar` and `.st-subhead`, and increased top padding on `.st-auth-page` (`26px + safe-top`), `.st-auth-top`, `.st-splash`, and `.header`.
3. **GlamGo AI No Background Page Refresh (`src/app.js`, `src/mobile/stitchScreens.js`):** Replaced full `render()` calls inside `handleAiUserMessage` and `ai-chat-reset` with targeted in-place `syncAiChatDom()` updates and guarded `canSafelyBackgroundRender()` with `state.aiChatOpen`.
4. **AI Chat Draft Preservation (`src/app.js`, `src/mobile/stitchScreens.js`):** Kept `#ai-chat-input` untouched during in-place AI updates and persisted `state.aiChatDraft` on typing so follow-up messages typed while AI is responding never disappear.
5. **AI New Chat Mid-Response (`src/app.js`, `src/api.js`, `src/mobile/stitchScreens.js`):** Added `"New"` button (`#ai-chat-reset-btn`) to Stitch Mobile AI header, wired monotonic `aiChatSessionToken` + `AbortController` (`signal` passed into `apiConciergeChat`), so starting a new chat while AI is responding cancels/ignores stale responses and resets busy state cleanly.
6. **Forgot Password Reset Code Screen (`src/app.js`, `src/mobile/stitchScreens.js`, `backend/app/api/v1/auth.py`):** Fixed `ReferenceError: hint is not defined` in desktop `auth()`, added loading feedback (`Sending reset code…`), inline error display, `"Already have a 6-digit code? Enter it"` shortcut, auto-focus on `#auth-reset-code-input`, and wired `EmailService.send_otp(user.email, code)` in `backend/app/api/v1/auth.py`.
7. **Resend OTP with Countdown Timer (`src/app.js`, `src/mobile/stitchScreens.js`, `styles.css`):** Added a 30-second countdown timer (`startOtpCooldown(30)`) updating `#otp-resend-btn` in place without re-rendering inputs across Mobile OTP, Email OTP, and Forgot Password reset confirmation.
8. **Strict 6-Digit OTP Limit (`src/app.js`, `src/mobile/stitchScreens.js`):** Set `maxlength="6" minlength="6" pattern="[0-9]{6}"` on all OTP/reset inputs plus live digit sanitization (`replace(/\D/g, '').slice(0, 6)`) and submit-time 6-digit validation.
9. **Search Results "View All" (`src/app.js`, `styles.css`):** Added `state.searchShowAll`, result count meta (`Showing 9 of N results`), and a `View all N results` button (`data-action="search-view-all"`) expanding beyond the initial 9 results.
10. **Search Loading Indicator (`src/app.js`, `styles.css`):** Rendered an animated `.gg-spinner` loading state (`Loading GlamGo catalog…`) instead of `"No matches"` while feeds are loading, and refreshed open search results automatically when live feeds arrive.
11. **Customer Support Contact Details (`src/app.js`, `src/mobile/stitchViews.js`, `styles.css`):** Replaced placeholder copy with clickable WhatsApp (`+91 63608 49512`), Call (`tel:+916360849512`), Email (`care@glamgo.in`), hours (`Daily, 8:00 AM – 9:00 PM IST`), Indiranagar Bengaluru HQ, AI Concierge CTA, and added a direct `Customer Support & Help` entry to Stitch Profile Hub.
12. **Default Fallback Image on Load Error (`src/app.js`, `src/styles/stitch-mobile.css`):** Added a global capture-phase `error` listener for `<img>` elements swapping failed images to context-appropriate local assets (`./assets/salon-editorial.webp`, `./assets/shop-editorial.webp`, `./assets/glamgo-logo.png`, or `./assets/home-editorial.webp`) with a one-shot guard, plus cream placeholders on image frames.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, verified via `apksigner`, and stream-installed + launched on `I2220`.

### Verification Results
- **Automated Tests:** `node --test tests/*.test.mjs` (**11/11 passed**) and `pytest backend/tests -q` (**38/38 passed**).
- **Live `390×844` Browser Verification (`http://127.0.0.1:5173/`):** Verified clean focused search input (zero inner box), brand logo top spacing (`y: 33px`), AI Concierge zero background refresh (`0` non-AI requests, scroll unchanged), typed draft preserved across live AI reply, New Chat mid-response with zero leak, Forgot Password reset-code screen opening cleanly, 30s Resend OTP countdown across Mobile OTP / Email OTP / Reset, strict 6-digit truncation (`1234567890` -> `123456`), Search loading indicator + `Showing 9 of 21` -> `View all 21`, and Customer Support contact cards.
- **Build, Sync & Android Device Deploy:** `npm run build` (`3.34s`), `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `2m 20s`), `apksigner.bat verify --print-certs GlamGo-tester.apk` (`CN=GlamGo Tester`), `adb install -r GlamGo-tester.apk` (**Success**) and launched `in.glamgo.app.dev`.

---

## Prompt Entry — `2026-12-24`: Uniform Full-Size Salon Cards for Both Women & Men in Explore → Salons

**Objective & Timestamp:** Render every salon card in **Explore → Salons** at the same full-size editorial card size as the first salon card for both Women and Men (`2026-12-24T03:14+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/mobile/stitchViews.js`:
  - Updated `renderStitchExplore` (`mode === 'salon'`, shared by Women and Men) to render all matching salons with `.st-salon-hero-card` (full-width photo, `Next slot today` badge, wishlist heart, title + rating, area + distance in km + service tags, `From ₹...`, and `View menu →`), with image and title also clickable to open Salon Detail.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, signed and verified with `apksigner`, and stream-installed + launched on `I2220`.

### Verification Results
- **Automated Tests:** `node --test tests/*.test.mjs` — **11 passed, 0 failed** (`245.3ms`).
- **Build, Sync & Android Device Deploy:** `npm run build` (`3.50s`), `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `1m 26s`), `apksigner.bat verify --print-certs GlamGo-tester.apk` (`CN=GlamGo Tester`), `adb install -r GlamGo-tester.apk` (**Success**) and launched `in.glamgo.app.dev`.

---

## Prompt Entry — `2026-12-24`: Show All City Salons on Mobile Home Feed (Women & Men)

**Objective & Timestamp:** Fix the Women's and Men's Stitch Home screens showing only 1 salon (`salons[0]`) under `Salons in Bengaluru` instead of listing all matching city salons (`2026-12-24T03:11+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/mobile/stitchViews.js`:
  - Replaced single `featuredSalon` (`salons[0]`) rendering in `renderStitchHomeFeed` with full `salons.map(...)` rendering for both Women's `Salons in <City>` (showing all 4 Bengaluru Women/Unisex salons: *Saffron & Silk Atelier*, *Kora Botanical Salon*, *The Whitefield Sanctuary*, *Lumen Hair & Beauty Loft*, with area, distance in km, rating, and starting price + `See all (N)` link) and Men's `Top Specialists & Barbers` (all Men/Unisex city salons).
  - Added `decoding="sync" loading="eager"` on every Home salon card thumbnail and removed the unused `featuredSalon` variable.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, signed and verified with `apksigner`, and stream-installed + launched on `I2220`.

### Verification Results
- **Live Render API Check (`https://glamgo-backend-lqn6.onrender.com/api/v1/catalog/salons?city=Bengaluru`):** Confirmed 5 Bengaluru salons total (`4` Women/Unisex: `l5`, `l6`, `l7`, `l8`; `2` Men/Unisex: `ml2`, `l7`).
- **Automated Tests:** `node --test tests/*.test.mjs` — **11 passed, 0 failed** (`279.4ms`).
- **Build, Sync & Android Device Deploy:** `npm run build` (`3.13s`), `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `1m 14s`), `apksigner.bat verify --print-certs GlamGo-tester.apk` (`CN=GlamGo Tester`), `adb install -r GlamGo-tester.apk` (**Success**) and launched `in.glamgo.app.dev`.

---

## Prompt Entry — `2026-12-24`: Universal Multi-Device Adaptive Fit for All Phone Models

**Objective & Timestamp:** Make the Stitch-designed GlamGo mobile app and mobile web layout adapt cleanly and fit every smartphone model — from compact `320px`–`360px` Androids/iPhone SE and standard `390px`–`412px` phones to `430px`+ flagships, short `<= 700px` screens, and `540px`–`768px` foldables/small tablets — with zero horizontal overflow, full 4-side safe-area support, and zero clipping (`2026-12-24T03:04+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/styles/stitch-mobile.css`:
  - Added fluid universal viewport scaling (`--st-gutter: clamp(12px, 4.2vw, 20px)`), 4-side safe-area insets (`top`, `bottom`, `left`, `right`), `100dvh` full-height handling, `overflow-x: clip`, `min-width: 0` flex/grid overflow guards, and `clamp()` responsive typography, hero heights, card widths, and sticky CTA sizing across all Stitch mobile screens.
  - Added `@media (max-width: 370px)` compact-phone rules (tighter top bar, card padding, mini add buttons, scaled floating AI dock, and vertically stacked 4-step `.booking-progress` labels so `Service`, `Specialist`, `Date & time`, and `Review` never clip at `320px`).
  - Added `@media (max-height: 700px)` short-screen rules for onboarding hero, detail hero, and modal max-height (`94dvh`).
  - Added `@media (min-width: 540px) and (max-width: 768px)` foldable & small-tablet rules (3-column product/service grids, `16:9` / `max-height: 320px` editorial hero cap so the floating AI Concierge pill never overlaps the hero CTA, centered `640px` shell width, and `560px` max sheet/modal width).
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt (`8,846,819` bytes), signed and verified with `apksigner`, and stream-installed + launched on `I2220`.

### Verification Results
- **Multi-Viewport Browser Audit (`http://127.0.0.1:5173/`):** Verified `0px` horizontal overflow across `320×667` (compact small phone), `360×780` (standard Android), `390×844` (standard iPhone/mid-size), `430×932` (large flagship), and `600×900` (foldable/small tablet with 3-col grid); then fixed both subtle polish items discovered (`320px` stacked booking stepper + `600px` hero aspect cap).
- **Automated Tests:** `node --test tests/*.test.mjs` — **11 passed, 0 failed** (`311.6ms`).
- **Build, Sync & Android Device Deploy:** `npm run build` (`4.01s`), `npx cap sync android` (`9` plugins synced), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `1m 31s`), `apksigner.bat verify --print-certs GlamGo-tester.apk` (`CN=GlamGo Tester`), `adb install -r GlamGo-tester.apk` (**Success** on `10BE5424Y4000E3`) and launched `in.glamgo.app.dev`.

---

## Prompt Entry — `2026-12-24`: Exhaustive End-to-End Mobile App Feature Audit & 11 Bug Fixes

**Objective & Timestamp:** Run every feature in GlamGo end-to-end (Intro, Auth, Location, Dual Theme, Explore, Search, Filters, At-Home & Salon Bookings, Beauty Store, Cart, Real COD Checkout, Order Tracking & Returns, AI Concierge, Profile Hub, Partner Portal 10-Section Salon Registration) and fix every functional, pricing, scroll, and visual issue found (`2026-12-24T02:55+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Bugs Found & Fixed
1. **Order Tracking `[object Object]` address & missing Return Request (`src/mobile/stitchScreens.js`):** Formatted `order.address` (`label — text`) properly and rendered seller package cards with courier tracking and live `Request return` (`return-request`) controls.
2. **Checkout vs Confirmation ₹100 total discrepancy (`src/mobile/stitchScreens.js`, `src/app.js`):** Included the exact backend delivery fee (`₹100` under `₹1,500`, `Free` at/above `₹1,500`, or live reservation `total_shipping`) in both Beauty Bag and Checkout so `Total Payable` matches confirmed orders to the exact rupee.
3. **AI Concierge action pill opening booking behind overlay (`src/app.js`):** Updated `action(el)` selector from `.ai-chat-drawer` to `.ai-chat-drawer, .st-ai-overlay` so clicking any AI recommendation immediately closes AI Concierge before opening the Booking sheet or detail screen.
4. **Filter Drawer scroll jump on close (`src/app.js`):** Restored `lockedScrollY` with `behavior: 'instant'` (avoiding conflict with `html { scroll-behavior: smooth }`) and prevented focus-scroll on drawer close.
5. **Location Modal `×` Close button scrolling offscreen (`src/styles/stitch-mobile.css`):** Made mobile `.modal-close` sticky at the top-right of scrollable modals so dismiss stays reachable at all times.
6. **Men's Explore `Beard` empty category pill & misleading city fallback (`src/app.js`, `src/mobile/stitchViews.js`):** Only show Men's `Beard` pill when live services exist in that category, and show a `Show All` reset action instead of `Switch to Bengaluru` when Bengaluru is already active.
7. **Beauty Bag `Remove` button, Wishlist inline heart remove & singular/plural labels (`src/mobile/stitchScreens.js`, `src/mobile/stitchViews.js`):** Added direct `Remove` on cart items, inline heart-remove buttons with accessible labels on all wishlist items, and singular/plural counts (`1 item`, `1 location saved`, `1 update`).
8. **Desktop Account header/sidebar showing in mobile `Personal information` & `Reviews` (`src/styles/stitch-mobile.css`):** Hid `.account-title` and `.account-sidebar` under `body.st-mobile-shell` and cleaned up Partner Workspace mobile header contrast.
9. **Auth wrong-password feedback & error toast icon (`src/app.js`, `src/mobile/stitchScreens.js`, `src/styles/stitch-mobile.css`):** Added persistent inline red error box (`state.authError`) inside Stitch Auth (`04`) and updated error toasts to show a `×` alert icon on a crimson-accent toast instead of a green checkmark.
10. **Splash `01` bottom strip & Screen `03` scroll offset (`src/styles/stitch-mobile.css`, `src/app.js`):** Pinned `.st-splash` full-viewport (`100dvh`) with dark `body.st-splash-active` background and instant scroll-to-top resets across Splash/Onboarding transitions.

### Verification Results
- **Automated Tests:** `node --test tests/*.test.mjs` (**11/11 passed**) + `pytest backend/tests -q` (**38/38 passed**).
- **Live `390×844` Browser E2E:** Verified real COD order creation (`#GGB30D14B8`), exact matching `₹991` checkout/confirmation/tracking totals, formatted delivery address, AI Concierge booking handoff, Filter Drawer scroll restoration, sticky Location `×`, Men's/Women's categories, Wishlist heart remove, inline Auth error & toast, and Partner 10-section salon registration.
- **Android Build & Live USB Device Smoke Test (`I2220`):** `npm run build` (`2.21s`), `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `1m 3s`), `apksigner` verified, `adb install -r GlamGo-tester.apk` (`Success`), launched cleanly (`PHONE_LIVE_PID=27731`, **0 `Capacitor/Console` errors**).

---

## Prompt Entry — `2026-12-24`: Lock Background Screen Scroll Behind Modals, Sheets & Drawers

**Objective & Timestamp:** Prevent the background page from scrolling behind open modals, booking sheets, filter drawers, and AI Concierge on mobile touch devices and web (`2026-12-24T02:38+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/app.js`: Added `setBodyScrollLock(locked)` to pin `document.body` (`position: fixed; top: -<scrollY>px`) and toggle `modal-open` on both `<html>` and `<body>` whenever any modal, filter drawer, mobile menu, or AI Concierge is open, restoring the exact scroll position when dismissed on the same view.
- `src/styles/stitch-mobile.css`: Added `html.modal-open, body.modal-open { overflow: hidden; overscroll-behavior: none; }`, `touch-action: none` on modal/drawer backdrops, and `overscroll-behavior: contain; touch-action: pan-y` on scrollable modal/drawer/chat bodies.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, verified with `apksigner`, and stream-installed + launched on `I2220`.

### Verification Results
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`200.98ms`).
- `npm run build && npx cap sync android && .\gradlew.bat assembleRelease --no-daemon` + `apksigner.bat verify` + `adb install -r GlamGo-tester.apk`: **BUILD SUCCESSFUL** (`1m 8s`), installed and launched on `I2220`.

---

## Prompt Entry — `2026-12-24`: Fix Mobile Booking Modal Z-Index Occlusion, Stitch Booking Sheet & IST Date Offset

**Objective & Timestamp:** Verify every click across the Stitch mobile app and fix appointment booking issues reported on Android (`2026-12-24T02:22+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Root Causes Found & Fixed
1. **Booking & modal footer occluded on mobile:** `.modal-backdrop` (`z-index: 100` in `styles.css`) was opening behind `.st-sticky-cta` (`z-index: 140`) and `.st-bottom-nav` (`z-index: 120`), covering `Back`, `Continue`, and `Pay & confirm` buttons. Raised `body.st-mobile-shell .modal-backdrop` to `z-index: 440` and `.modal` to `z-index: 441`.
2. **Stitch Booking Sheet mobile ergonomics:** Styled `body.st-mobile-shell .booking-modal` as a crisp flex bottom sheet (`92dvh`) with readable 4-step progress pills, rounded option cards, 3-column date tiles, 2-column time slot pills, and a solid safe-area-padded sticky `.booking-footer`.
3. **Salon booking empty-list edge case & smart defaults:** Added fallback matching in `bookingModal()` step `0` so salon categories always list matching services; pre-selected `'Any available expert'` and the first available local date in `openBooking()`.
4. **IST vs UTC 1-day date mismatch:** Updated `dateOptions()` in `src/app.js` to format `YYYY-MM-DD` using local calendar date instead of `toISOString().slice(0, 10)` so late-night IST bookings display the exact selected day (`Fri 25 Dec` → `25 December 2026`).

### Modified Files
- `src/styles/stitch-mobile.css`: Elevated `.modal-backdrop` (`z-index: 440`), styled `.booking-modal` (`.booking-progress`, `.booking-step`, `.booking-options`, `.date-grid`, `.time-grid`, `.booking-review`, `.booking-footer`).
- `src/app.js`: Added salon booking service fallback in `bookingModal()`, smart specialist/date defaults in `openBooking()`, and local-date formatting in `dateOptions()`.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, verified with `apksigner`, and stream-installed + launched on USB-connected phone (`I2220`).

### Verification Results
- Static audit confirmed **100% of `data-action` attributes** across `stitchViews.js` and `stitchScreens.js` map to active handlers in `app.js` (`0` unhandled actions).
- Live interactive `390×844` click-by-click walkthrough verified: Auth (Sign In / Create Account), Top Bar (Location sheet, Notifications sheet, Search → Service Detail), full **At-Home Booking Steps 2 → 3 → 4 (`Pay & confirm`)**, full **Salon Booking Steps 1 → 2 → 3 → 4 (`Pay & confirm`)**, Shop → Product Detail → Shade switch → Add to Bag → Cart qty → Checkout payment toggle, Full-Screen AI Concierge, and Profile Hub (Wishlist, Addresses, Wallet & Rewards) with **0 console errors** and **0 occluded buttons**.
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`256.25ms`).
- `npm run build && npx cap sync android && .\gradlew.bat assembleRelease --no-daemon` + `apksigner.bat verify` + `adb install -r GlamGo-tester.apk`: **BUILD SUCCESSFUL** (`1m 48s`), installed and launched on `I2220`.

---

## Prompt Entry — `2026-12-24`: Complete 1:1 Stitch Mobile Screen Parity (Screens 01–33 Including Splash, Onboarding, Auth, Details, Cart, Checkout, AI Concierge)

**Objective & Timestamp:** Bring **every** mobile screen in the GlamGo app — starting from the first-launch Deep Espresso Splash (`01`), 2-step Editorial Onboarding (`02`–`03`), Sign In & OTP (`04`), through Service/Salon/Product Details (`10`, `11`, `14`), Beauty Bag & Checkout (`15`), Confirmation (`16`), Wishlist (`18`), Notifications (`20`), Full-Screen AI Concierge (`22`), Order Tracking (`26`), Saved Addresses (`28`), Wallet & Rewards (`29`), Partner Portal (`31`), and Admin Operations (`33`) — to match the exact Stitch HTML designs (`2026-12-24T02:05+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified & Created Files
- `src/mobile/stitchScreens.js` *(new)*: Exact Stitch mobile screen renderers for `04` Auth & OTP (`renderStitchAuth`), `11` At-Home Service Detail & Hygiene Promise (`renderStitchServiceDetail`), `10` Salon Detail & Guest Menu (`renderStitchSalonDetail`), `14` Product Detail & Shade Selector (`renderStitchProductDetail`), `15` Beauty Bag & Checkout (`renderStitchCart`, `renderStitchCheckout`), `16` Confirmation (`renderStitchConfirmation`), `26` Live Order Tracking (`renderStitchTracking`), `18` Saved Wishlist (`renderStitchWishlist`), `20` Notifications (`renderStitchNotifications`), `28` Saved Addresses (`renderStitchAddresses`), `29` Wallet & Rewards (`renderStitchWalletRewards`), and `22` Full-Screen AI Concierge (`renderStitchAiConcierge`).
- `src/mobile/stitchViews.js`: Added exact Deep Espresso Splash (`01`, `renderStitchSplash`), upgraded Onboarding (`02` Three Worlds + `03` Tailor GlamGo 3-card preference + Bengaluru neighbourhood pills + Mumbai/South Delhi cards), and added `Replay Welcome Intro` in Profile.
- `src/styles/stitch-mobile.css`: Added complete pixel-faithful CSS styling for all Stitch screens `01`–`33` (scoped cleanly to mobile `st-mobile-shell`).
- `src/app.js`: Wired first-launch `01 Splash -> 02 Welcome -> 03 Personalize -> 04 Sign In/OTP -> 05 Home` intro sequence, routed all mobile detail/cart/checkout/confirmation/tracking/account/AI/partner/admin views to Stitch mobile renderers while preserving 100% of desktop web (`> 768px`) and live FastAPI forms/handlers.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, signed, verified with `apksigner`, and stream-installed + launched on USB-connected phone (`I2220`).

### Verification Results
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`200.35ms`).
- `npm run build && npx cap sync android`: **Succeeded** (`vite v7.3.7`, `52 modules`, `2.56s`, `9` Capacitor plugins synced).
- Live `390×844` browser walkthrough verified `01` Splash → `02` Onboarding Welcome → `03` Tailor GlamGo → `04` Sign In & OTP → `05` Home → `11` Service Detail → `10` Salon Detail → `14` Product Detail with **0 console errors**, **0 broken images**, and **0 horizontal overflow**.
- `.\gradlew.bat assembleRelease --no-daemon` + `apksigner.bat verify` + `adb install -r GlamGo-tester.apk`: **BUILD SUCCESSFUL** (`1m 1s`), signed by `CN=GlamGo Tester`, installed and launched on `I2220`.

---

## Prompt Entry — `2026-12-24`: Deep Backend, Neon DB, Web & Android App Connectivity Audit + Category Filter Fix

**Objective & Timestamp:** Deeply audit live Render backend, Neon Postgres database, CORS, Vercel proxy, and live USB-connected Android app (`in.glamgo.app.dev`) connectivity and fix any discovered data/filter mismatch (`2026-12-24T01:51+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/app.js`: Normalized category and brand comparisons in `getFilteredShopProducts` (`"hair care"` → `"Haircare"`, `"Beard"` → `"Beard Care"`, case/space-insensitive brand matching) so seller-submitted products in live Neon Postgres never silently hide under Beauty Store category filters on web or mobile.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt, verified with `apksigner`, and stream-installed onto the USB-connected Android device (`I2220`).

### Verification Results
- **Live Render Backend + Neon Postgres DB (`https://glamgo-backend-lqn6.onrender.com`):**
  - `/health/live` → `HTTP 200` (`status: "alive"`); `/health/ready` → `HTTP 200` (`status: "ready"`, `database: "healthy"`).
  - `/api/v1/catalog/services` (`17`), `/catalog/professionals` (`13`), `/catalog/salons` (`16`), `/products` (`13`), `/products/b1/offers` (`2` live offers), `/reviews` → all `HTTP 200` with zero broken image URLs.
  - `/api/v1/auth/login` → clean `HTTP 401` (`Incorrect email or password.`) confirming live DB auth queries; `/api/v1/concierge/chat` → `HTTP 200` returning live Neon Bengaluru recommendations.
  - **CORS Preflight (`OPTIONS`) & `GET`:** Verified exact `Access-Control-Allow-Origin` echoed for Android (`https://localhost`), iOS (`capacitor://localhost`), and Web (`https://glamgo-um5p.vercel.app`).
- **Live Vercel Web Proxy (`https://glamgo-um5p.vercel.app`):** `/health`, `/health/ready`, `/api/v1/catalog/services`, `/professionals`, `/salons`, `/products`, `/auth/login`, and `/concierge/chat` all verified end-to-end (`HTTP 200` / clean `401`).
- **Real Android Phone (`I2220` via USB `adb`):** Verified live Neon DB listings rendering cleanly in `in.glamgo.app.dev` over 5G+ with zero Capacitor/WebView errors, and updated APK via `adb install -r` (`Success`).
- **Automated Test Suites:** `node --test tests/*.test.mjs` (**11/11 passed**); `pytest backend/tests -q` (**38/38 passed**).
- **Build & Signing:** `npm run build` (`2.73s`), `npx cap sync android` (`9` plugins), `.\gradlew.bat assembleRelease --no-daemon` (**BUILD SUCCESSFUL** in `1m 6s`), verified via `apksigner.bat`.

---

## Prompt Entry — `2026-12-24`: Implement Stitch Native Mobile App UI (Screens 01–33) & Rebuild Signed APK

**Objective & Timestamp:** Redesign the GlamGo mobile application and mobile viewport (`<= 768px` or Capacitor native app) to match the exact Stitch UI/UX specifications (`GlamGo-Mobile-App-Screens-01-to-32.pdf` plus newly added Stitch Screen `33 · Admin Operations & Moderation` in Stitch project `15474117223005418185`), while keeping desktop web (`> 768px`), all live FastAPI endpoints, Razorpay checkout, geolocation, and tests intact (`2026-12-24T01:30+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified & Created Files
- `src/styles/stitch-mobile.css` *(new)*: Full Stitch native mobile design system scoped to `body.st-mobile-shell` / `@media (max-width: 768px)` — Women's Warm Ivory (`#F7F4EF`) + Men's Deep Forest Green (`#1E2D28` / `#FBC27D`) dual themes, `Cormorant Garamond` + `Manrope`, compact sticky top bar, 3-pillar cards, editorial hero cards, horizontal specialist/ritual strips, 2-column service/product grids with shade dots, Near-to-Far salon cards, Arrival Safety OTP dark card, 5-tab bottom navigation bar (`Home · Explore · Shop · Bookings · Profile`), elevated opaque `#exp-filter-drawer` sheet (`z-index: 430`), and native bottom-sheet styling for modals.
- `src/mobile/stitchViews.js` *(new)*: Modular Stitch mobile view renderers (`isStitchMobileMode`, `renderStitchTopBar`, `renderStitchBottomNav`, `renderStitchOnboarding`, `renderStitchHomeFeed`, `renderStitchProductCard`, `renderStitchExplore`, `renderStitchBeautyStore`, `renderStitchBookingsOverview`, `renderStitchProfileHub`) using `decoding="sync" loading="eager"` for instant photo rendering in mobile WebViews.
- `index.html`: Linked `./src/styles/stitch-mobile.css` alongside `./styles.css`.
- `src/app.js`: Added `compass` icon, `mobileTab` and `onboardingStep` state, `renderStitchFilterDrawer()`, `renderStitchMobileLanding()`, responsive `st-mobile-shell` routing inside `render()`, Stitch action handlers (`location-open`, `switch-to-bengaluru`, `stitch-tab`, `stitch-explore-mode`, `stitch-open-filters`, `stitch-onboard-next`, `stitch-pick-city`, `home-cat`, `salon-cat`, `shop-cat`), and breakpoint resize watcher without touching desktop layouts or unit-test VM slicer anchors.
- `GlamGo-tester.apk` *(local build artifact)*: Rebuilt and signed Capacitor Android release APK (`8,831,775 bytes`) bundling the new Stitch mobile UI.
- Stitch Design Canvas (`projects/15474117223005418185`): Added missing Screen `33 · Admin Operations & Moderation` (`screens/33-admin-operations/AdminOperations.html`, node `node_6936362984883630574`) so every live app view has a matching Stitch screen.

### Verification Results
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`177.13ms`).
- `npm run cap:config && npm run build && npx cap sync android`: **Succeeded** (`vite v7.3.7`, `51 modules transformed`, `2.01s`; all `9` Capacitor Android plugins synced).
- Live browser verification at `http://127.0.0.1:5173/` against isolated local FastAPI preview DB (`127.0.0.1:8000`):
  - `390×844` Women's Home, Men's Grooming Home (`#1E2D28` + `#FBC27D`), Explore At-Home 2-column grid, Explore Salons (`Distance: Near to Far` with `km` badges), opaque Filter & Sort bottom sheet (both `Reset` and `Apply` unoccluded above bottom nav), Beauty Store (`The Daily Renewal Serum` banner + 2-column products with shade dots), and one-click `Switch to Bengaluru` banner all rendered with zero console errors, zero broken images, and zero horizontal overflow.
  - `1280×800` desktop viewport confirmed `st-mobile-shell` is inactive and the classic desktop header renders unchanged.
- `.\gradlew.bat assembleRelease --no-daemon` & `apksigner.bat verify --print-certs GlamGo-tester.apk`: **BUILD SUCCESSFUL** (`2m 45s`, `486 actionable tasks: 64 executed, 422 up-to-date`), verified signed by `CN=GlamGo Tester, OU=Mobile, O=GlamGo, L=Bengaluru, ST=Karnataka, C=IN`.

---

## Prompt Entry — `2026-12-22`: Fix Capacitor Cold-Start Timeout & Android 15/16 Status Bar Overlap

**Objective & Timestamp:** Fix two real-device Capacitor issues reported via Android screenshot (`2026-12-22T21:41+05:30`): (1) initial catalog fetches aborting at `15s` during Render free-tier cold start (`27.7s` observed wake-up), showing *"Home treatments catalog unavailable"*, and (2) Android 15/16 status bar icons overlapping scrolled category cards. Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `src/api.js`: Increased `DEFAULT_API_TIMEOUT_MS` from `15000` to `45000` so mobile launches wait cleanly through Render free-tier cold starts.
- `scripts/prepare-mobile-config.mjs`, `capacitor.config.json`: Added Capacitor 8 `SystemBars` config (`insetsHandling: 'css'`, `initialViewportFitValueHint: 'cover'`, `hidden: false`).
- `styles.css`: Replaced non-matching `header.site-header` safe-area selector with fixed `body.is-native-app::before` status-bar scrim (`#f7f4ef` Women / `#1e2d28` Men), `body.is-native-app #app` top inset padding, and `var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))` bottom spacing.

### Verification Results
- Live Render probe (`https://glamgo-backend-lqn6.onrender.com/api/v1/catalog/services?city=Bengaluru`): First cold request timed out at `60s`; wake-up retry returned `HTTP 200` with all `16` services in `27.7s`; subsequent health check returned `HTTP 200` in `1.15s`.
- `npm run cap:config && npm run build && npx cap sync android`: **Succeeded** (`vite v7.3.7`, `49 modules transformed`, `2.17s`).
- `.\gradlew.bat assembleRelease --no-daemon`: **BUILD SUCCESSFUL** (`486 actionable tasks: 40 executed, 446 up-to-date`, `2m 10s`), producing signed `android/app/build/outputs/apk/release/app-release.apk` and `GlamGo-tester.apk` (`8,807,195 bytes`, verified with `apksigner.bat`).
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`275.79ms`).

---

## Prompt Entry — `2026-12-22`: Remove Extra Brown Focus Rectangle Inside Search Input

**Objective & Timestamp:** Remove the overhanging inner brown `outline` drawn on `#global-search` inside `.search-input` (`2026-12-22T21:36+05:30`). Changes kept local on `release/54ba3db` until explicit push approval.

### Modified Files
- `styles.css`: Added `outline: none;` to `.search-input input`, `.search-input input:focus`, and `.search-input input:focus-visible` to override the global `input:focus-visible { outline: 2px solid var(--terracotta-deep); outline-offset: 2px; }` rule inside the bordered `.search-input` wrapper.

### Verification Results
- Live browser check at `http://127.0.0.1:5173/#home` (`390×844`): Focused `#global-search` via both click and keyboard `Tab`; confirmed no inner brown outline appears inside `.search-input`.
- `npm run build`: **Succeeded** (`vite v7.3.7`, `49 modules transformed`, `4.58s`).

---

## Prompt Entry — `2026-12-13`: Signed Tester Android APK Setup & Download Link Support

**Objective & Timestamp:** Configure conditional Android release signing (`keystore.properties`), add optional `VITE_ANDROID_APK_URL` / store URL support to the website's **Get App** modal, generate a local gitignored tester signing keystore, and compile & verify the signed tester APK (`2026-12-13T21:45+05:30`). Changes kept local on `release/54ba3db` until explicit push approval; no keystore files or passwords committed or recorded.

### Modified & Created Files
- `.gitignore`: Added `android/keystore/` and `android/keystore.properties` exclusions.
- `android/keystore.properties.example`: Added credential-free signing template.
- `android/app/build.gradle`: Added conditional `signingConfigs.release` reading gitignored `android/keystore.properties` when present.
- `src/components/appDownload.js`: Added optional `VITE_ANDROID_APK_URL`, `VITE_PLAY_STORE_URL`, and `VITE_IOS_APP_URL` support (sanitized via `sanitizeExternalHttpUrl`) in `renderAppDownloadModal()`.
- `docs/MOBILE_SETUP.md`: Documented Section 8 (`Tester APK Distribution`).

### Verification Results
- `npm run cap:config && npm run build && npx cap sync android`: **Succeeded** (`vite v7.3.7`, `49 modules transformed`, `2.44s`).
- `.\gradlew.bat assembleRelease --no-daemon`: **BUILD SUCCESSFUL** (`486 actionable tasks: 475 executed, 11 up-to-date`, `4m 5s`), producing signed `android/app/build/outputs/apk/release/app-release.apk` (`8,807,075 bytes`) + copy `GlamGo-tester.apk`.
- `apksigner.bat verify --print-certs`: Verified `Signer #1 certificate DN: CN=GlamGo Tester, OU=Mobile, O=GlamGo, L=Bengaluru, ST=Karnataka, C=IN`.
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`211.29ms`).

---

## Prompt Entry — `2026-12-13`: Build GlamGo Capacitor 8 Mobile App (Android + Prepared iOS)

**Objective & Timestamp:** Package GlamGo’s shared Vite + Vanilla JS marketplace into a Capacitor 8 (`8.7.1`) mobile application (`android/` + CocoaPods-prepared `ios/`) connecting to the shared FastAPI backend, preserving Customer, Partner, and Admin flows, desktop/mobile web functionality, secure native token storage, foreground geolocation, Android back-button/safe-area navigation, and native Razorpay checkout (`2026-12-13T21:00+05:30`). Changes kept strictly local on `release/54ba3db` until explicit push confirmation.

### Modified & Created Files
- `package.json`, `package-lock.json`: Added `@capacitor/core@8.7.1`, `@capacitor/android@8.7.1`, `@capacitor/ios@8.7.1`, `@capacitor/cli@8.7.1`, `@capacitor/assets@4.0.0`, `@capacitor/app@8.1.2`, `@capacitor/browser@8.0.5`, `@capacitor/geolocation@8.2.6`, `@capacitor/keyboard@8.0.6`, `@capacitor/network@8.0.1`, `@capacitor/splash-screen@8.0.2`, `@capacitor/status-bar@8.0.4`, `@aparajita/capacitor-secure-storage@8.0.1`, `capacitor-razorpay@1.3.0`, and mobile scripts (`cap:config`, `cap:assets`, `cap:sync`, `cap:android`, `cap:ios`, `mobile:build:emulator`, `mobile:build:staging`, `mobile:build:prod`).
- `.gitignore`: Added ignore rules for Android/iOS build outputs, Pods, local SDK paths, keystores/provisioning profiles, and `.env.mobile.*.local` files.
- `.env.mobile.emulator.example`, `.env.mobile.staging.example`, `.env.mobile.production.example`: Added clean environment templates with provisional `CAP_APP_ID=in.glamgo.app.dev` and no secrets.
- `scripts/prepare-mobile-config.mjs`, `capacitor.config.json`: Generated Capacitor config (`appName: GlamGo`, `webDir: dist`, `androidScheme: https`, `StatusBar` `LIGHT` style on `#F7F4EF`, splash config).
- `scripts/generate-mobile-assets.mjs`, `resources/*`, `public/assets/icons/*`, `public/manifest.webmanifest`: Generated crisp adaptive icons and light/dark splash assets (`74` Android, `7` iOS, `7` PWA assets).
- `android/`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/debug/AndroidManifest.xml`, `android/app/src/debug/res/xml/network_security_config_dev.xml`: Added Android native project with `allowBackup="false"`, `usesCleartextTraffic="false"` (and debug-only `10.0.2.2` cleartext config), `adjustResize`, foreground-only location permissions, `glamgo://` deep link intent filter, App Links template, and UPI app `<queries>`.
- `ios/`, `ios/App/App/Info.plist`: Prepared iOS CocoaPods project (`9` plugins detected) with `NSLocationWhenInUseUsageDescription`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `glamgo` URL scheme, and UPI/external `LSApplicationQueriesSchemes`.
- `backend/app/core/config.py`: Added `"https://localhost"`, `"capacitor://localhost"`, and `"http://localhost"` to `BACKEND_CORS_ORIGINS` (requires backend deploy before packaged mobile release).
- `index.html`: Added `viewport-fit=cover` for edge-to-edge notch/safe-area rendering.
- `src/components/appDownload.js`: Hid web app-download banner and modal when running inside `isNativeApp()`.
- `src/mobile/helpers.js`, `src/mobile/storage.js`, `src/mobile/location.js`, `src/mobile/payments.js`, `src/mobile/native.js`: Added pure platform helpers, Keystore/Keychain-backed secure token storage with `localStorage` migration, `@capacitor/geolocation` permission handling, `capacitor-razorpay` native wrapper, and Android back-button / deep-link / network / keyboard / splash / status-bar lifecycle handlers.
- `src/api.js`: Resolved Capacitor native origins via `resolveMobileApiBase()`, delegated `tokenStorage` to `secureTokenStorage`, and added `15s`/`30s` `AbortController` timeouts + offline-safe error handling without dropping refresh tokens on temporary disconnects.
- `src/app.js`, `styles.css`: Integrated native boot initialization (`initSecureTokenStorage`, `initNativeShell`), sticky `.offline-status-banner` with retry, resume booking/order reconciliation, dual Web + Native Razorpay checkout flows (`apiVerifyPayment`), foreground geolocation integration, authenticated inline preview overlay for partner uploads on native, external URL routing (`openExternalUrl`), and safe-area/keyboard CSS rules.
- `docs/MOBILE_SETUP.md`: Added complete mobile setup, local backend connectivity, architecture, push/deep-link limitations, and Play Store / App Store release-readiness guide.
- `tests/mobile-native.test.mjs`: Added unit tests covering `resolveMobileApiBase`, `parseGlamGoDeepLink`, `sanitizeExternalHttpUrl`, and `resolveBackNavigationStep`.

### Verification Results
- `npm run cap:config && npm run build && npx cap sync && npx cap ls`: **Succeeded** (`vite v7.3.7`, `49 modules transformed`, `3.31s`; `9 Capacitor plugins` synced for both `android` and `ios`).
- `.\gradlew.bat assembleDebug --no-daemon` (with Temurin JDK `21.0.13.1` + Android SDK `android-36` + Build-Tools `35.0.0`/`36.0.0`): **BUILD SUCCESSFUL** (`365 actionable tasks`, `9m 58s`), producing `android/app/build/outputs/apk/debug/app-debug.apk` (`10,406,269 bytes`).
- `node --test tests/*.test.mjs`: **11 passed, 0 failed** (`295.73ms`).
- `D:\PROJECTS\Glamgo 4\.venv\Scripts\python.exe -m pytest backend/tests -q`: **38 passed** (`33.39s`).
- **Remaining Hardware Verification:** Live Android Emulator or USB device launch/QA (`adb devices` currently empty) and macOS/Xcode iOS build/run.

---

## Prompt Entry — `2026-12-03`: Redesign Salon Detail Page Layout (Preserve Colors & Fonts)

**Objective & Timestamp:** Redesign `salonDetail()` (`2026-12-03T18:55+05:30`) to match the asymmetric hero + rounded photo carousel, rating pill, 3-column Service Categories cards with icons/subtitles, split Team + Customer Reviews row, and sticky `VISIT DETAILS` card with pill CTA — while preserving GlamGo's exact existing background palette and Serif/Sans fonts. Changes kept local until explicit push approval.

### Modified Files
- `branch-release-54ba3db/src/app.js`: Added `salonGalleryIndex`, `getSalonGalleryImages()`, `salonCategoryMeta()`, carousel navigation handlers (`salon-gallery-prev`, `salon-gallery-next`, `salon-gallery-dot`), and updated `salonDetail()`.
- `branch-release-54ba3db/styles.css`: Added scoped `.salon-detail-v2` and `.salon-v2-*` responsive grid and card styles using existing palette and typography CSS variables.

### Verification Results
- `npm run build`: **Succeeded** (`vite v7.3.7`, `15 modules transformed`, `2.61s`).
- `node --test tests/*.test.mjs`: **7 passed, 0 failed** (`267.23ms`).

---

## Prompt Entry — `2026-12-03`: 10-Section Salon Owner Registration & Persistent Multi-Format File Uploads

**Objective & Timestamp:** Require salon owners applying to list their salon on GlamGo (`2026-12-03T18:48+05:30`) to provide all 10 structured onboarding sections (with **Section 2: Business Documents** kept strictly optional), supporting `PDF`, `DOC`, `DOCX`, `JPG`, `JPEG`, `PNG`, `WEBP` (and `MP4`, `MOV`, `WEBM` walkthrough videos) uploads, admin moderation preview, and automatic salon/menu/staff hydration on approval. Changes kept local until explicit push approval.

### Modified & Created Files
- `branch-release-54ba3db/backend/app/models/catalog.py`: Added `PartnerDraft.application_data_json` and `PartnerUpload` binary storage model with `is_public` access control flag.
- `branch-release-54ba3db/backend/app/core/database.py`: Added idempotent `partner_drafts.application_data_json` column migration and `partner_uploads` table creation across SQLite and PostgreSQL.
- `branch-release-54ba3db/backend/app/schemas/partner.py`: Added `UploadedFileRef`, 10 structured salon section Pydantic schemas (with `SalonBusinessDocuments` strictly optional and IFSC/email/account validation), `SalonRegistrationPayload`, `salon_application` on `PartnerApplicationCreate`, and `application_data` on `PartnerDraftResponse`.
- `branch-release-54ba3db/backend/app/schemas/admin.py`: Added `application_data` to `PartnerDraftModerationResponse`.
- `branch-release-54ba3db/backend/app/api/v1/partners.py`: Added `POST /api/v1/partners/uploads` (strict extension allowlists `PDF/DOC/DOCX/JPG/PNG/WEBP` & `MP4/MOV/WEBM`, size limits, ownership), `GET /api/v1/partners/uploads/{upload_id}` (owner/admin gate on private KYC docs, `X-Content-Type-Options: nosniff`), and strict `salon_application` + upload-ownership enforcement in `POST /api/v1/partners/apply`.
- `branch-release-54ba3db/backend/app/api/v1/admin.py`: Returned `application_data` in admin partner draft endpoints and hydrated `Salon`, `Service` menu rows, and `SalonStaff` rows from approved salon applications.
- `branch-release-54ba3db/src/api.js`: Added `apiUploadPartnerFile()` (FormData + Bearer refresh retry) and `apiFetchPartnerUploadBlob()`.
- `branch-release-54ba3db/vercel.json`: Added `media-src 'self' https: blob:;` to CSP for walkthrough video playback.
- `branch-release-54ba3db/src/app.js`: Added state-backed 10-section **Salon Owner Registration** form (`renderSalonOwnerRegistrationForm`, Section 2 clearly marked `OPTIONAL`), repeatable service/staff builders, multi-format upload chips with preview/remove, client-side validation, and structured 10-section Admin review detail modal.
- `branch-release-54ba3db/styles.css`: Added responsive luxury styling for `.salon-reg-*` sections, dropzones, file chips, amenity pills, and `.admin-salon-review`.
- `branch-release-54ba3db/backend/tests/test_salon_registration.py` (new): Added tests for upload allowlists & private/public access control, mandatory section enforcement, optional Section 2 submission, spoofed-upload rejection, and admin approval hydration.

### Verification Results
- `pytest backend/tests/test_salon_registration.py backend/tests/test_partner_custom_services.py -v`: **5 passed** (`8.18s`).
- `npm run build`: **Succeeded** (`vite v7.3.7`, `15 modules transformed`, `4.75s`).
- `node --test tests/*.test.mjs`: **7 passed, 0 failed** (`342.36ms`).

---

## Prompt Entry — `2026-11-26`: Restrict Free-Tier Failover to 500-RPD Flash Lite Models (`3.1` → `3.5`)

**Objective & Timestamp:** Restrict the automatic Gemini model failover list (`2026-11-26T09:40+05:30`) exclusively to the two high-quota free-tier Flash Lite models (`gemini-3.1-flash-lite` → `gemini-3.5-flash-lite`, 500 RPD each), removing the 20-RPD `gemini-3-flash-preview` and `gemini-3.8-flash` models. Keep changes local until explicit push approval.

### Modified Files
- `branch-release-54ba3db/backend/app/services/ai_concierge_service.py`: Updated `FALLBACK_GEMINI_MODELS` to `("gemini-3.1-flash-lite", "gemini-3.5-flash-lite")`.
- `branch-release-54ba3db/backend/tests/test_concierge.py`: Updated 503 failover assertion to verify failover from `gemini-3.1-flash-lite` to `gemini-3.5-flash-lite`.

### Verification Results
- `pytest backend/tests/test_concierge.py -v`: **4 passed** (`11.71s`).
- Restarted local FastAPI backend on `127.0.0.1:8000` with the updated failover list.

---

## Prompt Entry — `2026-11-26`: Enable Free-Tier Gemini `AQ.` Key on `generativelanguage.googleapis.com` with Model Failover

**Objective & Timestamp:** Route Google AI Studio's `AQ.` keys directly to the free-tier `generativelanguage.googleapis.com` Gemini API endpoint (`2026-11-26T09:28+05:30`), switch the default model to `gemini-3.1-flash-lite` (`maxOutputTokens: 1024`), and add automatic failover across `("gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-3.8-flash")` on transient HTTP errors (`404`, `429`, `500`, `502`, `503`, `504`) so live AI responses work free without GCP billing.

### Modified Files
- `branch-release-54ba3db/backend/app/core/config.py`: Changed default `GEMINI_MODEL` to `"gemini-3.1-flash-lite"`.
- `branch-release-54ba3db/render.yaml`: Updated `GEMINI_MODEL` value to `"gemini-3.1-flash-lite"`.
- `branch-release-54ba3db/backend/app/services/ai_concierge_service.py`: Updated `resolve_gemini_endpoint()` to route both `AQ.` and `AIza` keys to `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`, bumped `maxOutputTokens` to `1024`, and added `FALLBACK_GEMINI_MODELS` / `RETRYABLE_GEMINI_HTTP_CODES` automatic failover in `generate_gemini_concierge_reply()`.
- `branch-release-54ba3db/backend/tests/test_concierge.py`: Updated endpoint assertions for `gemini-3.1-flash-lite` and verified 503 failover from `gemini-3.1-flash-lite` to `gemini-3-flash-preview`.

### Verification Results
- `pytest backend/tests/test_concierge.py -v`: **4 passed** (`17.87s`).
- Live local smoke check (`POST http://127.0.0.1:8000/api/v1/concierge/chat` for `"Recommend a brightening facial under Rs 2000"` in Bengaluru): Returned **`200 OK`** with `"source": "gemini"`, recommending **Botanical De-Tan & Glass Skin** (`s9`, ₹1699) with zero warnings in Uvicorn logs.

---

## Prompt Entry — `2026-11-26`: Grounded AI Beauty Concierge v2 (Gemini API + Catalog & Account Context)

**Objective & Timestamp:** Upgrade GlamGo's AI Beauty Concierge (`2026-11-26T08:54+05:30`) to call Gemini (`gemini-2.5-flash`) with Vertex AI Express (`AQ.`) and Google AI Studio (`AIza`) auto-routing, grounded on live PostgreSQL/SQLite catalog data (`Service`, `Salon` + `SalonMenuService`, Beauty Store `Product`, and optional signed-in `Booking`/`Order` records), server-side ID/URL validation, multi-turn conversation history, dynamic tab/audience welcome & quick-prompt pills, `New` chat reset, and `book-salon` `data-service-id` wiring. Keep all changes local until explicit push approval.

### Modified & Created Files
- `branch-release-54ba3db/backend/app/core/config.py`: Added `GEMINI_API_KEY` and `GEMINI_MODEL` (`"gemini-2.5-flash"`) settings.
- `branch-release-54ba3db/render.yaml`: Added `GEMINI_MODEL` and secret placeholder `GEMINI_API_KEY` (`sync: false`).
- `branch-release-54ba3db/.env` (gitignored, local-only): Configured `GEMINI_API_KEY` via environment variable.
- `branch-release-54ba3db/backend/app/schemas/concierge.py`: Added `ConciergeHistoryTurn`, extended `ConciergeChatRequest` (`city`, `experience`, `history`), added `service_id` on `ConciergeAction`, and added `source` (`"gemini"` | `"fallback"`) on `ConciergeChatResponse`.
- `branch-release-54ba3db/backend/app/services/ai_concierge_service.py` (new): Implemented `resolve_gemini_endpoint()`, `build_catalog_context()`, `validate_concierge_actions()`, and `generate_gemini_concierge_reply()` with structured JSON schema output and strict server-side ID/URL sanitization.
- `branch-release-54ba3db/backend/app/api/v1/concierge.py`: Updated `POST /api/v1/concierge/chat` with per-client rate limiting (`20 / 300s`), optional auth (`get_optional_current_user`), Gemini-first execution with graceful deterministic fallback (`_fallback_chat` supporting services, salons, Beauty Store products, and signed-in bookings/orders), and narrowed booking-status keyword matching so general how-it-works queries resolve cleanly.
- `branch-release-54ba3db/src/api.js`: Updated `apiConciergeChat()` to forward `{ message, location, city, audience, experience, history }`.
- `branch-release-54ba3db/src/app.js`: Added `getAiWelcomeMessage()`, `getAiQuickSuggestions()`, `conciergeContextWaUrl()`, dynamic `aiChatDrawer()` (`New` reset button, `data-service-id` on `.ai-action-btn`, city subtitle), multi-turn `history` payload in `handleAiUserMessage()`, and `ai-chat-reset` click handler.
- `branch-release-54ba3db/styles.css`: Added `.ai-chat-reset-btn` styling for the chat header reset pill.
- `branch-release-54ba3db/backend/tests/test_concierge.py`: Expanded test suite covering config, fallback branches (facial/hair/products/bookings), `AQ.` vs `AIza` endpoint routing, schema & hallucinated-ID/URL filtering, timeout fallback, and empty-message validation.

### Verification Results
- `pytest backend/tests/test_concierge.py -v`: **4 passed** (`test_concierge_config`, `test_concierge_fallback_facial_hair_products_and_bookings`, `test_concierge_gemini_endpoint_routing_and_hallucination_guard`, `test_concierge_graceful_fallback_on_gemini_failure_and_validation`).
- `npm run build`: **Succeeded** (`vite build` compiled `dist/` cleanly in 5.13s).
- `node --test tests/*.test.mjs`: **7 passed, 0 failed**.
- Live local smoke check (`POST http://127.0.0.1:8000/api/v1/concierge/chat` for `"Recommend a brightening facial under Rs 2000"` in Bengaluru): Returned `200 OK` with catalog-grounded `The Signature Facial` (`s1`) recommendation and `"source": "fallback"`; Uvicorn log showed upstream Vertex AI Express HTTP 403 (`This API method requires billing to be enabled` on GCP project `#869259547008`), confirming both `AQ.` header/endpoint auth reachability and automatic fail-safe fallback.

---

## Prompt Entry — `2026-11-26`: Show Bengaluru-Only Availability Notice & One-Click Switch in Services

**Objective:** When a user's active location is outside Bengaluru, clearly inform them in Services that at-home services are currently available in Bengaluru and provide a one-click `Switch to Bengaluru` button (plus in empty-city states across Professionals and Salons).

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Added `.city-availability-banner` with `Switch to Bengaluru` (`data-action="location-set" data-id="Indiranagar, Bengaluru"`) when `userCity` is not Bengaluru in `homePage()`, and updated empty states in `homePage()` (`servicesResultsHtml`, `prosSection`) and `salonPage()` to offer one-click `Switch to Bengaluru`.
- `styles.css`: Added `.city-availability-banner` styling.

**Verification Results:**
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`, `3.68s`).
- `node --test tests/*.test.mjs`: `7/7` tests passed (`0` failed).

---

## Prompt Entry — `2026-11-26`: Live Location Prompt, Strict City Filtering, Salon Distance (km) & Near-to-Far Filter Inside Filters

**Objective:** Immediately request live browser geolocation on startup so services/salons/professionals load for the user's location only; ensure all dynamic city headings (`Discover salons in {City}.`, `Services in {City}.`, `Professionals in {City}.`, `Salons in {City}.`) always reflect the exact selected/live city; keep salon location & distance (`km`) filtering strictly inside `Show filters` (no outside bar) with `Distance: Near to far` only (no `Far to near`); restrict At-Home professionals strictly to the active city with no distance shown.

**Created & Modified Files (`branch-release-54ba3db`):**
- `src/app.js`:
  - Added `requestLiveLocation()` called on initial boot in `init()` (once per browser session via `sessionStorage`) and wired `live-location` action inside the salon filter panel.
  - Updated `normalizeCity()` to strip Indian state/country/PIN tokens (`INDIAN_STATES_OR_COUNTRY`) so non-metro cities (e.g. `Pune, Maharashtra, India` → `Pune`, `Manipal, Karnataka, India` → `Manipal`) update all dynamic city headings accurately; explicitly synced `state.locationCity` on `location-set` and updated Men's salon hero heading to display `userCity` too.
  - Updated `resolveUserCoords()`, `resolveSalonCoords()`, and `enrichSalonWithDistance()` to compute accurate `km` from live GPS or selected area/city coordinates without falsely falling back to Mumbai for unknown cities, displaying `.salon-km-pill` (`X.X km away`) on salon cards.
  - Kept `SALON_SORT_OPTIONS` to `Distance: Near to far` (`distance-asc`, default) alongside standard sort options (removed `Far to near`), removed outside `.salon-location-bar`, and placed `Location & distance` (`Use live location`, `Change city`, `All in <City>`, `Within 3/5/8/15 km`) cleanly inside the `Show filters` panel/drawer.
  - Tightened `isProAvailableInCity()` and `isServiceAvailableInCity()` to enforce strict normalized city matching (returning `false` when missing/mismatched), keeping At-Home professional cards free of distance labels.
- `styles.css`: Styled `.filter-location-box`, `.filter-location-current`, `.filter-location-actions`, and `.salon-km-pill`.
- `tests/location-filtering.test.mjs`: Added unit tests for salon km computation, near-to-far sorting, radius filtering, non-metro city normalization, and strict city-only At-Home professional matching.

**Verification Results:**
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`, `3.31s`).
- `node --test tests/*.test.mjs`: `7/7` tests passed (`0` failed).

---

## Prompt Entry — `2026-11-25`: Custom Service Creation & Pricing for Salon Owners & Professionals

**Objective:** Allow both **Salon Owners** (`Service catalogue`) and **Professionals** (`Services & pricing`) to create, edit, price, and remove their own custom services, and expose those custom services cleanly in public Salon Detail menus, At-Home catalogs, and the Customer Booking flow.

**Created & Modified Files (`branch-release-54ba3db`):**
- `backend/app/models/catalog.py`: Added nullable `salon_id` and `professional_id` foreign keys on `Service`, `Salon.menu_services`, `ProfessionalProfile.custom_services`, and `Service.professional_name`.
- `backend/app/core/database.py`: Added idempotent `services.salon_id` and `services.professional_id` column migrations in `ensure_phase13_schema_columns()`.
- `backend/app/schemas/catalog.py`: Extended `ServiceResponse` (`salon_id`, `professional_id`, `professional_name`) and `SalonResponse` (`menu_services`).
- `backend/app/schemas/partner.py`: Added `PartnerCustomServiceCreate` and `PartnerCustomServiceUpdate`.
- `backend/app/api/v1/services.py`, `backend/app/api/v1/api.py`, `backend/app/api/v1/concierge.py`: Filtered `Service.salon_id.is_(None)` on public At-Home queries so salon-only menu items stay scoped to their salon while custom Professional services appear in At-Home discovery.
- `backend/app/api/v1/salons.py`: Preloaded `Salon.menu_services` and serialized active `menu_services` in `format_salon()`.
- `backend/app/api/v1/bookings.py`: Verified selected `Service` is active and validated cross-salon `service.salon_id` ownership during booking creation.
- `backend/app/api/v1/partners.py`: Added `GET/POST/PUT/DELETE /partners/salon/services*` with automatic category sync (`_sync_salon_categories`), and added `POST/PUT /partners/professional/services/custom*` alongside catalog assignment/unlinking.
- `src/api.js`: Added partner custom-service API helpers (`apiCreateProfessionalCustomService`, `apiUpdateProfessionalCustomService`, `apiGetSalonServices`, `apiCreateSalonService`, `apiUpdateSalonService`, `apiDeleteSalonService`).
- `src/app.js`: Added shared `partnerCustomServiceForm()` in both `Salon Owner -> Service catalogue` and `Professional -> Services & pricing`, rendered custom salon menus with direct `Book` buttons in `salonDetail()`, displayed `professional_name` in `serviceDetail()`, and resolved custom services & owning specialists in `bookingModal()` / `booking-confirm`.
- `styles.css`: Styled `.service-line b`, `.partner-service-form`, and `.partner-row-actions`; wrapped `.dash-row` to prevent narrower-viewport action clipping and hid `.floating-concierge-dock` under `body.modal-open` so drawers and modals are never overlapped.
- `backend/tests/test_partner_custom_services.py`: Added CRUD, authorization (`403`/`400`), catalog isolation, and customer booking tests.

**Verification Results:**
- `pytest backend/tests/test_partner_custom_services.py backend/tests/test_audience_catalog.py backend/tests/test_concierge.py -v`: `10 passed in 8.59s`.
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`, `3.10s`).
- `node --test tests/*.test.mjs`: `5/5` tests passed.

---

## Prompt Entry — `2026-11-25`: Rename Experience Switcher Pill Label from `Home` to `At Home`

**Objective:** Replace the `Home` tab label with `At Home` in the header experience switcher (`expTabs`).

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Updated `expTabs` first entry label from `'Home'` to `'At Home'`.

**Verification Results:**
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`, `3.77s`).
- `node --test tests/*.test.mjs`: `5/5` tests passed.

---

## Prompt Entry — `2026-11-25`: Add Free Brevo HTTPS Transactional Email Provider (No Domain Required)

**Objective:** Allow Email OTPs to be sent from Render Free tier to any customer email address (for free, without purchasing or verifying a custom domain) via Brevo's HTTPS transactional email API (`https://api.brevo.com/v3/smtp/email`).

**Modified Files (`branch-release-54ba3db`):**
- `backend/app/core/config.py`: Added `BREVO_API_KEY` and `BREVO_FROM_EMAIL` settings.
- `backend/app/services/email_service.py`: Added `_resolve_brevo_sender()` and `_send_via_brevo()`, prioritizing Brevo HTTPS API → Resend → SMTP in production.
- `render.yaml`: Added `BREVO_API_KEY` and `BREVO_FROM_EMAIL` (`sync: false`).
- `backend/tests/test_email_service.py`: Added tests for Brevo sender resolution, HTTPS payload structure, and production provider priority (`5 passed in 1.45s`).

**Verification Results:**
- `pytest backend/tests/test_email_service.py -v`: `5 passed in 1.45s`.

---

## Prompt Entry — `2026-11-25`: Fix Production Email OTP Delivery via Resend HTTPS API on Render

**Objective:** Ensure Email OTP login works reliably on Render + Vercel by prioritizing the Resend HTTPS API in production (avoiding Render Free tier's blocked outbound SMTP port) and preventing public webmail `SMTP_FROM_EMAIL` addresses (such as `@gmail.com`) from breaking Resend's `from` validation.

**Created & Modified Files (`branch-release-54ba3db`):**
- `backend/app/core/config.py`: Added optional `RESEND_FROM_EMAIL` setting.
- `backend/app/services/email_service.py`: Added `_resolve_resend_from()` (skips `@gmail.com` / public webmail domains and defaults cleanly to `GlamGo <onboarding@resend.dev>` unless a verified domain or `RESEND_FROM_EMAIL` is supplied), extracted `_send_via_smtp()` and `_send_via_resend()` (with HTTP error body logging), and prioritized Resend HTTPS API before SMTP when `ENVIRONMENT=production`.
- `backend/tests/test_email_service.py`: Added 3 unit tests covering sender resolution, production Resend-first order, and development SMTP-first order.

**Verification Results:**
- `pytest backend/tests/test_email_service.py -v`: `3 passed in 1.27s`.

---

## Prompt Entry — `2026-11-25`: Declare `WHATSAPP_CONCIERGE_NUMBER` in `render.yaml`

**Objective:** Declare `WHATSAPP_CONCIERGE_NUMBER: "916360849512"` in `render.yaml` alongside `SEED_ON_STARTUP` so Render Blueprint manages all non-secret backend settings cleanly from `render.yaml`.

**Modified Files (`branch-release-54ba3db`):**
- `render.yaml`: Added `WHATSAPP_CONCIERGE_NUMBER` (`"916360849512"`) under `envVars`.

**Verification Results:**
- Verified YAML syntax matches existing `render.yaml` `envVars` schema.

---

## Prompt Entry — `2026-11-25`: Update WhatsApp Concierge Number to `916360849512`

**Objective:** Update the GlamGo WhatsApp Concierge phone number across backend config, router, and frontend to `916360849512` and restart the local FastAPI backend.

**Modified Files (`branch-release-54ba3db`):**
- `backend/app/core/config.py`: Updated `WHATSAPP_CONCIERGE_NUMBER` to `"916360849512"`.
- `backend/app/api/v1/concierge.py`: Updated fallback WhatsApp number inside `_wa_url()` to `"916360849512"`.
- `src/app.js`: Updated `CONCIERGE_WHATSAPP_NUMBER` to `'916360849512'`.

**Verification Results:**
- `pytest backend/tests/test_concierge.py -v`: `3 passed, 1 warning in 5.41s`.
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`).

---

## Prompt Entry — `2026-11-25`: Port Floating AI Concierge, WhatsApp Capsule Dock & Backend Concierge API

**Objective:** Port only the floating bottom-right `AI Concierge [Ask AI] | [WhatsApp]` capsule dock, slide-up AI chat drawer, and WhatsApp links from `d:\PROJECTS\Glamgo 4` into `d:\PROJECTS\Glamgo 4\branch-release-54ba3db`, backed by a catalog-aware FastAPI concierge endpoint without copying unrelated header, hero, or homepage layout changes.

**Created & Modified Files (`branch-release-54ba3db`):**
- `backend/app/core/config.py`: Added `WHATSAPP_CONCIERGE_NUMBER` setting (`"919876543210"`).
- `backend/app/schemas/concierge.py`: Created Pydantic schemas `ConciergeChatRequest`, `ConciergeAction`, and `ConciergeChatResponse`.
- `backend/app/api/v1/concierge.py`: Created `GET /api/v1/concierge/config` and `POST /api/v1/concierge/chat` endpoints querying active `Service` and `Salon` catalog records by keyword, city/location, and audience (`women`/`men`/`unisex`), returning structured booking/navigation actions and WhatsApp deep links.
- `backend/app/api/v1/api.py`: Registered `concierge.router` at `/api/v1/concierge`.
- `backend/tests/test_concierge.py`: Added Pytest coverage for `/api/v1/concierge/config`, `/api/v1/concierge/chat` (facial, women/men hair, hygiene, WhatsApp, and empty-input 422 validation).
- `src/api.js`: Added `apiConciergeChat({ message, location, audience })`.
- `src/app.js`: Added `whatsapp`, `sparkle`, `bot`, and `send` SVG icons, `aiChatOpen` / `aiChatBusy` / `aiChatMessages` state, `floatingConciergeDock()`, `aiChatDrawer()`, `buildLocalAiReply()` fallback, `handleAiUserMessage()`, click handlers (`toggle-ai-chat`, `ai-prompt`, drawer auto-close on navigation/booking), `#ai-chat-form` submit handler, and mounted the dock & drawer in `render()`.
- `styles.css`: Appended scoped styles for `.floating-concierge-dock`, `.concierge-capsule-island`, `.capsule-ai-trigger`, `.capsule-wa-trigger`, `.ai-chat-drawer`, and mobile breakpoints (`<=700px` dock elevation above mobile nav, `<=600px` mobile bottom-sheet drawer).

**Verification Results:**
- `pytest backend/tests/test_concierge.py -v`: `3 passed, 1 warning in 6.29s`.
- `npm run build`: Built cleanly (`vite v7.3.7`, `15 modules transformed`).
- `node --test tests/*.test.mjs`: `5/5` tests passed.

---

## Prompt Entry — `2026-11-25`: Sync PostgreSQL Sequences Before Seeding Products in Neon

**Objective:** Prevent `salon_staff_pkey` / sequence collisions on PostgreSQL from aborting `seed_database()` before `# 5. Seed Products & Variants` executes, ensuring Men (`mb1–mb4`), Women (`b3`, `b6`), and Unisex (`b1`, `b2`, `b4`, `b5`, `b7`) products sync into Neon PostgreSQL cleanly.

**Modified Files (`branch-release-54ba3db`):**
- `backend/app/services/seed_service.py`: Extracted `_sync_pg_sequences(db)` using `pg_get_serial_sequence` across `users`, `professional_profiles`, `salon_staff`, `product_variants`, `seller_listings`, and `availabilities`, invoking it both before and after seeding.

**Verification Results:**
- Executed `python -m backend.app.services.seed_service` locally against `sqlite:///./glamgo_dev.db`: Passed cleanly.
- `pytest backend/tests/test_audience_catalog.py`: Passed cleanly.

---

## Prompt Entry — `2026-11-25`: Full 6-Phase Salon Marketplace E2E QA & Bug Fixes

**Objective:** Execute a full 6-phase end-to-end live lifecycle test (Owner registration -> Admin approval -> Owner workspace management -> Customer booking -> Owner appointment management -> Admin governance) and fix all discovered bugs.

**Modified Files (`branch-release-54ba3db`):**
- `src/api.js`: Exempted `/payments/` endpoints from the HTTP `401` JWT refresh interceptor so gateway authentication failures never rotate/clear a signed-in user's session or double-fire `/payments/razorpay/create-order`.
- `backend/app/api/v1/payments.py`: Deleted `initiating` `PaymentTransaction` rows on deterministic `razorpay.errors.BadRequestError` failures (including `Authentication failed`) for both orders and bookings so failed gateway handshakes do not leave a booking stuck in `409 Conflict`.
- `backend/app/api/v1/admin.py`: Removed `'unspecified'` from `AudienceUpdate.audience` (`Literal["women", "men", "unisex"]`) and parsed matching service categories (`Hair`, `Skin`, `Nails`, `Makeup`, `Spa`, `Beard`) from `draft.description` during partner salon approval.
- `src/app.js`: Displayed the booked specialist (`b.professional`) inside Partner Workspace Appointments rows and added a `Cancel` action button on `pending` bookings alongside `confirmed` controls.
- `styles.css`: Added `min-width: 0; overflow: hidden;` on `.availability-grid button` and wrapped `.availability-grid` to 4 columns at `@media (max-width: 950px)` so Saturday/Sunday buttons stay cleanly within the viewport.

**Verification Results:**
- 6-Phase E2E Browser Walkthrough (`http://127.0.0.1:5173/`): Passed Owner sign-up (`200`), Partner draft submission (`200`), pre-approval isolation, Admin approval (`200` + role upgrade + Audit log), Owner profile/staff persistence across reload, Customer Women/Men salon discovery & detail view, Booking DB persistence (`200` + reload), Owner live appointment visibility & KPI metrics, and Admin governance view.
- Post-fix `pytest` (`test_razorpay_checkout.py`, `test_booking_payment_state.py`, `test_security_hardening.py`, `test_audience_catalog.py`), `npm run build`, & `node --test tests/*.test.mjs`: Passed cleanly.

---

## Prompt Entry — `2026-11-25`: Seed & Sync Men, Women & Unisex Catalog Listings on Startup

**Objective:** Ensure all existing Men (`ms1–ms8`, `201–203`, `ml1–ml4`, `mb1–mb4`), Women, and Unisex services, specialists, salons, and products in `seed_service.py` are seeded and properly categorized across both local SQLite and Neon PostgreSQL (Render).

**Modified Files (`branch-release-54ba3db`):**
- `backend/entrypoint.sh` & `render.yaml`: Enabled `SEED_ON_STARTUP` (`"true"`) by default so the idempotent `python -m backend.app.services.seed_service` runs on container startup and syncs missing/updated `men`, `women`, and `unisex` listings without touching existing customer orders, bookings, or accounts.

**Verification Results:**
- Executed `python -m backend.app.services.seed_service` locally against `sqlite:///./glamgo_dev.db`:
  - `services`: `men: 8`, `women: 8`, `unisex: 1`
  - `professional_profiles`: `men: 3`, `women: 5`, `unisex: 2`
  - `salons`: `men: 4`, `women: 5`, `unisex: 3`
  - `products`: `men: 4`, `unisex: 5`, `women: 2`

---

## Prompt Entry — `2026-11-24`: Razorpay Standard Web Checkout Completion & Verification

**Objective:** Complete and verify GlamGo's Razorpay Standard Web Checkout integration without duplicating existing routes, configure environment variables (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `VITE_RAZORPAY_KEY_ID`) in the gitignored `.env`, align error status codes (`401` auth failure, `500` gateway failure, `400` missing verification fields / signature mismatch), and verify end-to-end tests + live Razorpay order creation.

**Created & Modified Files (`branch-release-54ba3db`):**
- `.env` *(gitignored, untracked)*: Configured `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `VITE_RAZORPAY_KEY_ID` (`KEY_ID` only for Vite).
- `backend/app/schemas/payment.py`: Added `order_id` to `PaymentOrderResponse` alongside `razorpay_order_id`, and made `PaymentVerifyRequest` signature fields optional so missing/blank fields return HTTP `400`.
- `backend/app/api/v1/payments.py`: Populated `order_id` on `PaymentOrderResponse`, updated `_raise_gateway_error()` to return `401` on gateway auth failure and `500` on gateway API errors, and enforced an upfront `400` validation for missing fields in `verify_razorpay_payment()` before `HMAC-SHA256` signature verification.
- `src/app.js`: Supported `payOrder.razorpay_order_id || payOrder.order_id` in both Order Checkout and Booking Checkout.
- `backend/tests/test_razorpay_checkout.py`: Added automated tests covering `< 100` paise validation (`400`), auth failure (`401`), gateway error (`500`), missing verify fields (`400`), invalid `HMAC-SHA256` signature (`400` without marking paid), and valid `HMAC-SHA256` verification (`200`).

**Verification Results:**
- `pytest backend/tests/test_razorpay_checkout.py backend/tests/test_booking_payment_state.py backend/tests/test_security_hardening.py backend/tests/test_audience_catalog.py`: `19/19` passed in `11.58s`.
- Live Razorpay probe (`api.razorpay.com`): Returned `Authentication failed` (`401` via `_raise_gateway_error`), confirming auth-error handling works and indicating the test key pair should be refreshed in Razorpay Dashboard if rotated.
- `npm run build` (`2.02s`), `node --test tests/*.test.mjs` (`5/5`), `git check-ignore -v .env`, & tracked-file secret scan: Passed cleanly with zero credentials in source files.

---

## Prompt Entry — `2026-11-24`: Remove `"unspecified"` Audience State (Default to `"unisex"`)

**Objective:** Eliminate the `"unspecified"` audience state across frontend, backend models/schemas, database migrations, and tests, replacing it with `"unisex"` so all existing listings are visible in both **Women** and **Men**.

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Updated `matchesAudience()`, `isVisibleInAudience()`, `getRelatedProducts()`, search, booking modal, and `audienceOptions()` to treat missing/legacy `'unspecified'` values as `'unisex'`, removed `'unspecified'` dropdown option and `isUnclassified`.
- `backend/app/models/catalog.py`: Changed `Service`, `ProfessionalProfile`, `Salon`, and `Product` `audience` defaults from `'unspecified'` to `'unisex'`.
- `backend/app/schemas/catalog.py` & `backend/app/schemas/partner.py`: Restricted `Audience` to `Literal["women", "men", "unisex"]` with `"unisex"` default and added `_normalize_audience` response coercion for legacy `'unspecified'` values.
- `backend/app/core/database.py`: Updated `ensure_phase13_schema_columns()` defaults to `'unisex'` and added idempotent startup `UPDATE` statements converting `NULL`/empty/`'unspecified'` rows to `'unisex'` across `services`, `salons`, `products`, and `professional_profiles`.
- `backend/app/services/seed_service.py`: Updated fallback audience defaults from `'unspecified'` to `'unisex'`.
- `tests/audience-filter.test.mjs` & `backend/tests/test_audience_catalog.py`: Updated audience filtering and schema migration assertions for `'unisex'`.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `5/5` passed.
- `pytest backend/tests/test_security_hardening.py backend/tests/test_audience_catalog.py`: `14/14` passed.

---

## Prompt Entry — `2026-11-24`: Auto-Normalize PostgreSQL `DATABASE_URL` Driver for Neon/Render

**Objective:** Automatically normalize `postgres://` and `postgresql://` connection strings in `Settings.DATABASE_URL` to `postgresql+psycopg://` so any raw Neon PostgreSQL URL works seamlessly with `psycopg` v3 across both FastAPI and Alembic.

**Modified Files (`branch-release-54ba3db`):**
- `backend/app/core/config.py`: Added `@field_validator("DATABASE_URL")` (`normalize_database_url`) converting `postgres://` and `postgresql://` prefixes to `postgresql+psycopg://`.

**Verification Results:**
- Live Render check (`https://glamgo-backend-lqn6.onrender.com/health/ready`): HTTP `200`, `{"status":"ready","database":"healthy","cache":"fallback_memory","redis_required":false}`.
- `pytest backend/tests/test_security_hardening.py backend/tests/test_audience_catalog.py`: Passed cleanly.

---

## Prompt Entry — `2026-11-24`: App Banner Luxury Monogram Logo (`/ui-ux-pro-max`)

**Objective:** Replace the `G✦` text badge inside the top `"Download the GlamGo App"` banner with the luxury GlamGo monogram emblem (`./favicon.svg`) and polish its responsive framing.

**Modified Files (`branch-release-54ba3db`):**
- `src/components/appDownload.js`: Replaced `<span class="app-banner-icon">G✦</span>` with `<img class="app-banner-icon-img" src="./favicon.svg" alt="" width="28" height="28" aria-hidden="true">`.
- `styles.css`: Added `.app-banner-icon-img` styling (`28×28` desktop, `24×24` mobile `<= 680px`, subtle champagne hairline border and shadow).

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Treatment Category Image Framing & Distinct Men's Packages Photo

**Objective:** Ensure every category card under `#categories` ("Browse by treatment.") frames the treatment subject clearly at all responsive alignments without narrow horizontal clipping, and give Men's `Packages` a distinct photo from `Spa`.

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`: Replaced fixed `128px` / `82px` heights on `.home-categories .category-art` with `height: auto; aspect-ratio: 4 / 3; overflow: hidden;`, and set `object-fit: cover; object-position: center 45%;` on `.home-categories .category-art img`.
- `src/app.js`: Updated `MEN_CATEGORY_IMAGES.Packages` from duplicate `./assets/men-massage.webp` to `./assets/men-beard.webp`.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Luxury Monogram Favicon Suite (`/ui-ux-pro-max`)

**Objective:** Design and implement a dedicated editorial **GlamGo** monogram favicon suite matching the platform's espresso-black, ivory, champagne, and terracotta palette.

**Created & Modified Files (`branch-release-54ba3db`):**
- `public/favicon.svg`: Vector `64×64` luxury squircle (`#1E1C1A`) with inner champagne hairline border (`#C8A878`), centered serif `G` monogram (`#FAF7F2` -> `#E5D5BE`), and 4-point terracotta-champagne star accent.
- `public/favicon-32x32.png` & `public/apple-touch-icon.png`: Supersampled `512×512` -> LANCZOS-downscaled `32×32` and `180×180` PNG fallbacks for legacy browsers and mobile home screens.
- `index.html`: Wired `favicon.svg`, `favicon-32x32.png`, and `apple-touch-icon.png` in `<head>`.

**Verification Results:**
- Visually inspected `public/apple-touch-icon.png`: Crisp centered serif monogram, clean squircle corners, and balanced star accent.
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Transparent GLAMGO Logo Assets (`glamgo-logo.png` & `glamgo-logo-light.png`)

**Objective:** Replace the rectangular JPEG GLAMGO logo with true alpha-transparent PNG variants for light and dark surfaces so the logo blends seamlessly into every background with zero box or edge halo.

**Created & Modified Files (`branch-release-54ba3db`):**
- `public/assets/glamgo-logo.png` & `public/assets/glamgo-logo-light.png`: Created alpha-transparent (`474×130` RGBA) PNG variants (`glamgo-logo.png` for ivory/light surfaces; `glamgo-logo-light.png` with warm terracotta `G` + ivory `LAMGO` for dark surfaces).
- `src/app.js` & `src/public-landing.js`: Switched light-surface wordmarks (`header()`, `onboarding()`, public header) to `./assets/glamgo-logo.png` and dark-surface wordmarks (`auth()`, `footer()`, `partnerPage()`, `adminPage()`, public footer) to `./assets/glamgo-logo-light.png`.
- `index.html`: Updated `<link rel="icon">` to `type="image/png" href="./assets/glamgo-logo.png"`.
- `styles.css`: Removed the ivory background sticker box and `mix-blend-mode: multiply` from `.brand-logo-img` and dark `.wordmark` selectors.

**Verification Results:**
- `Select-String` scan for `glamgo-logo.jpg`: Zero references remaining in `src/` or `index.html`.
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Compact 5-Column / 4-Column Cards Across Home, Salons & Shop

**Objective:** Reduce card sizes and proportionally scale padding, headings, and CTAs across all three main sections (Home `.card-grid`, Salons `.salon-grid`, and Shop `.product-grid`) so 1–2 more items fit per row cleanly on desktop and laptop viewports.

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`:
  - Increased desktop columns to `5` (`.card-grid`, `.product-grid`) and `4` (`.salon-grid`), and `4`/`3` inside `.collection-layout.with-filters`, with tighter `14px` gaps.
  - Added proportional laptop (`<= 1200px`: `4`/`3` cols), tablet (`<= 860px`: `3`/`2` cols), and mobile (`<= 700px`: `2`/`1` cols) breakpoints.
  - Scaled `.card-body`, `.salon-body`, and `.product-body` padding (`12px`), heading/product title sizes (`21px`/`22px`/`13.5px`), pricing (`13.5px`/`14.5px`), and CTA buttons (`min-height: 36px`) proportionally.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Compact Shop Product Card Sizing

**Objective:** Make Shop section product cards cleaner, more uniform, and better proportioned across desktop, tablet, and mobile without altering Home services, Salons, header, footer, or functionality.

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`:
  - Changed `.product-image` aspect ratio from `4 / 5` to `1 / 1` (`object-fit: cover`).
  - Set `.product-grid` and `.collection-layout.with-filters .product-grid` to `repeat(4, minmax(0, 1fr))` with `16px` gap on desktop (`3` on tablet, `2` with `12px` gap on mobile) and updated `.product-body` padding to `14px`.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Site-Wide GLAMGO Logo & Favicon Replacement

**Objective:** Replace every remaining `GLAMGO✦` text wordmark across all views with `./assets/glamgo-logo.jpg`, add it as the site favicon, and ensure crisp dark-surface contrast.

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Replaced all 5 remaining `GLAMGO<span>✦</span>` wordmarks (`onboarding()`, `auth()`, `footer()`, `partnerPage()`, `adminPage()`) with `<img src="./assets/glamgo-logo.jpg" alt="GLAMGO" class="brand-logo-img">`.
- `src/public-landing.js`: Replaced both `GLAMGO<span>✦</span>` wordmarks (header & footer) with the same `.brand-logo-img` mark.
- `index.html`: Added `<link rel="icon" type="image/jpeg" href="./assets/glamgo-logo.jpg" />`.
- `styles.css`: Added dark-surface ivory badge framing (`.footer .wordmark`, `.wordmark.light`, `.dash-sidebar .wordmark`, `.admin-sidebar .wordmark`, `.public-footer .wordmark`) with compact `32px` logo height so the serif wordmark stays crisp against dark backgrounds.

**Verification Results:**
- `Select-String` scan for `GLAMGO<span>`: Zero occurrences remaining in `src/`.
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Header GLAMGO Logo Prominence & Contrast Polish

**Objective:** Increase the header GLAMGO brand logo size, contrast/saturation blend, alignment padding, and hover polish without altering any other layout or functionality.

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`:
  - Updated `.wordmark .brand-logo-img` to `40px` desktop height (`196px` max-width) and `32px` mobile height (`156px` max-width) with `filter: contrast(1.22) saturate(1.18) brightness(1.06)` and `mix-blend-mode: multiply`.
  - Added `.wordmark:hover .brand-logo-img` (`transform: scale(1.03); opacity: 0.92;`) and `display: inline-flex; align-items: center; padding-right: 6px;` on `.header .wordmark`.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Default Homepage Replacement & Header GLAMGO Logo

**Objective:** Replace the default `public` landing view on `/` with the split-screen `AT-HOME BEAUTY` (`landing`, `experience: 'home'`) homepage and integrate the uploaded GLAMGO serif logo into the header while keeping all backend APIs, routing, auth, and features intact.

**Modified & Added Files (`branch-release-54ba3db`):**
- `public/assets/glamgo-logo.jpg`: Added the uploaded GLAMGO serif brand logo asset.
- `src/app.js`:
  - Set `defaults.experience` to `'home'` and initial `state.view` to `'landing'` (with `experience: saved.experience || 'home'`) so `/` opens directly into the split-screen `AT-HOME BEAUTY` homepage (`Professional beauty care, at your doorstep.`, `Explore services` CTA, luxury editorial photo, horizontal `discovery-bar` with Location + `Search services, categories or specialists`, and `Women` / `Men` toggle).
  - Updated `header()` wordmark link to render `<img src="./assets/glamgo-logo.jpg" alt="GLAMGO" class="brand-logo-img">`.
  - Updated `public-home`, `guest-browse`, and `applyPostAuthNavigation()` so brand-logo clicks, guest browsing, and default post-auth navigation route directly to `view = 'landing'` (`experience = 'home'`) and persist state cleanly.
- `styles.css`: Added scoped `.wordmark .brand-logo-img` sizing and desktop/mobile responsive rules (`mix-blend-mode: multiply` + subtle brightness/contrast blend onto `--ivory`).

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly after final edit.
- `node --test tests/*.test.mjs`: `6/6` passed after final edit.
- Live browser check (`http://127.0.0.1:5173/`): Confirmed `/` opens into `AT-HOME BEAUTY`, header logo renders cleanly alongside `Home` / `Salons` / `Shop` tabs, Location + Search container, `Women` / `Men` toggle, and all icons with zero horizontal overflow on desktop (`1440×900`) and mobile (`390×844`).

---

## Prompt Entry — `2026-11-24`: Login Show/Hide Password Toggle

**Objective:** Add a Show/Hide Password eye-icon toggle inside the GlamGo login/auth password input fields without altering the existing login layout, theme, typography, buttons, or behavior.

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`:
  - Added `eyeOff` SVG path in the `icons` map right after `eye`.
  - Wrapped `input[name="password"]` (Sign In / Create Account) and `input[name="new_password"]` (Password Reset confirm) inside `<div class="password-field">` with a right-aligned `<button type="button" class="password-toggle" data-action="toggle-password" aria-label="Show password" aria-pressed="false">` showing `icon('eye', 18)` by default.
  - Added `toggle-password` handling in `action(el)` to toggle `input.type` (`password` ↔ `text`), swap between `eye` and `eyeOff` icons, and update `aria-label` / `aria-pressed` directly in-place without calling `render()` so typed input values stay intact.
- `styles.css`:
  - Added scoped `.password-field`, `.password-field input` (`padding-right: 44px`), and `.password-toggle` styles so the toggle sits centered vertically on the right edge without changing input height, spacing, colors, or buttons.

**Verification Results:**
- `npm run build` (`vite build`): Passed cleanly (`✓ built in 3.79s`).
- `node --test tests/*.test.mjs`: `6/6` passed.
- Live browser check (`http://127.0.0.1:5173/`): Confirmed masked default (`type="password"`), `type="text"` reveal with preserved input text, toggling back to masked `type="password"`, `aria-label`/`aria-pressed` updates, and crisp alignment with zero horizontal overflow on desktop (`1440×900`) and mobile (`390×844`).

---

## Prompt Entry — `2026-11-24`: App Download Banner/Modal (Kept) & Gender Hub Removed

**Objective:** Keep only the dismissible top App Download plugin bar & modal (`AppDownloadBanner` / `AppDownloadModal`), and remove the extra Men/Women `GenderServicesHub` / `servicesCatalog` section per user review.

**Modified & Deleted Files (`branch-release-54ba3db`):**
- `src/components/appDownload.js`: Kept `AppDownloadBanner` (`sessionStorage` key `glamgo_app_banner_dismissed=true`) and `AppDownloadModal` (store links, `+91` 10-digit Share App Link form with validation & feedback, desktop SVG QR preview).
- `src/components/genderServicesHub.js` & `src/data/servicesCatalog.js`: Deleted.
- `src/app.js`: Removed `GenderServicesHub`, `ServiceDetailDrawer`, `SERVICES_CATALOG`, `?section=` sync, and `hub*` state/handlers while keeping `AppDownloadBanner` and `AppDownloadModal`.
- `styles.css`: Removed `.gender-hub` / `.service-detail-drawer` / `[data-gender=...]` styles while keeping `.app-download-banner` and `.app-download-modal` responsive styles.

**Verification Results:**
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Passed.
- `node --test tests/*.test.mjs`: `6/6` passed.

---

## Prompt Entry — `2026-11-24`: Full Security Audit, Vulnerability Remediation & `.gitignore` Hardening

**Objective:** Audit repository tracking/history, `.gitignore`, FastAPI backend endpoints, rate limiting, financial/rewards logic, and SPA frontend rendering for security vulnerabilities, then patch and verify every finding with automated tests.

**Modified & Created Files (`branch-release-54ba3db`):**
- `.gitignore`: Added `.env.*` (preserving `!.env.*.example` and public `!.env.production`), certificate/key exclusions (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `*.crt`), package credential exclusions (`.npmrc`, `.pypirc`), and log/coverage exclusions (`*.log`, `.coverage`, `coverage/`).
- `backend/app/api/v1/auth.py`:
  - Blocked anonymous self-registration to all non-customer roles (`admin`, `salon_owner`, `professional`, `seller`) with `403 Forbidden`.
  - Normalized emails to lowercase with `func.lower(User.email)` in `/register` and `/login` to eliminate case-variant duplicate accounts.
  - Added `Depends(auth_limiter)` to `POST /api/v1/auth/refresh` and capped `PasswordResetConfirm.new_password` at 72 characters.
- `backend/app/schemas/auth.py` & `backend/app/core/security.py`: Enforced `min_length=6, max_length=72` (and 72 UTF-8 byte checks) on passwords so empty passwords and >72-byte `bcrypt` `ValueError` HTTP 500 crashes are prevented.
- `backend/app/core/rate_limit.py`: Fixed `X-Forwarded-For` spoofing bypass (only reading the right-most proxy hop when the peer is loopback/private, never the client-controlled left-most hop) and bounded `_in_memory_windows` to `5000` keys to prevent memory DoS.
- `backend/app/api/v1/users.py` & `backend/app/core/config.py`:
  - Added `ALLOW_DEMO_GIFT_CARDS: bool = False` so hardcoded demo gift cards (`GLAM500`, `LUXE1000`, `BRIDAL2500`) are disabled in `ENVIRONMENT=production` by default.
  - Blocked multi-referrer farming so each account can redeem at most one referral welcome bonus ever, added `rewards_limiter` on `POST /api/v1/users/rewards/redeem`, and normalized `PUT /api/v1/users/profile` email uniqueness case-insensitively.
- `backend/app/api/v1/bookings.py`: Added `arrival_otp_limiter` (`8` attempts / `300s`) on `POST /api/v1/bookings/{booking_id}/verify-arrival-otp`.
- `backend/app/schemas/commerce.py`: Added strict `http`/`https` URL validators on `ShipmentCreate.tracking_url` and `ReturnRequestCreate.evidence_image_url` to block `javascript:` and `data:` XSS payloads.
- `backend/app/main.py` & `backend/app/core/logging_config.py`: Disabled `/openapi.json` when `ENABLE_DOCS=false`, sanitized `X-Request-ID` against `^[A-Za-z0-9._-]{1,64}$`, and expanded `JSONLogFormatter.SENSITIVE_KEYS` (`smtp_password`, `resend_api_key`, `fast2sms_api_key`, `otp`).
- `index.html`, `src/app.js`, & `vercel.json`: Removed inline `onload`/`onerror` handlers, added `safeHttpUrl()` + `rel="noopener noreferrer"` on courier tracking links, and added a production `Content-Security-Policy` header in `vercel.json`.
- `backend/tests/test_security_hardening.py`: Created 9 automated security regression tests covering all remediated vectors.

**Verification Results:**
- `pytest backend/tests/test_security_hardening.py backend/tests/test_audience_catalog.py`: `14 passed in 8.07s`.
- `node --test tests/*.test.mjs`: `6/6` passed.
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Passed (`✓ built in 3.92s`).
- `git status` & `git diff` secret scan: Confirmed zero secrets tracked in working tree (advised rotation of historical `DATABASE_URL` exposed in past commit `54ed942`).

---

## Prompt Entry — `2026-11-24`: Render & Vercel Production Deployment Readiness

**Objective:** Prepare `release/54ba3db` for production Render + Vercel deployment without committing secrets.

**Modified Files (`branch-release-54ba3db`):**
- `render.yaml`: Added `branch: release/54ba3db`, `ALLOW_DEV_OTP_ECHO: "false"`, `SMTP_HOST: smtp.gmail.com`, `SMTP_PORT: "587"`, `SMTP_FROM_NAME: GlamGo`, and `sync: false` placeholders for `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, and `RESEND_API_KEY`.
- `backend/requirements.txt`: Pinned `dnspython>=2.6.0` for live DNS MX real-email verification in Docker.
- `backend/app/core/config.py`: Added `https://glamgo-um5p.vercel.app` to `BACKEND_CORS_ORIGINS`.
- `CHANGEREPORT.md`: Prepended Prompt Entry.

**Verification Results:**
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Passed.
- `pytest backend/tests/test_email_otp.py`: 5 passed in 23.75s.
- Secret scan on `git diff`: Verified zero literal credentials or secrets.

---

## Prompt Entry — `2026-11-24`: Remove "Audience not specified" Badge & Clean Catalogue Note

**Objective:** Remove the unnecessary `"Audience not specified"` badge on listing cards and simplify the Women/Men catalogue note.

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Updated `audienceBadge` to render only the `Unisex` badge (hiding `'Audience not specified'`) and simplified `generalCatalogueNote` to `'Showing Men and unisex listings.'` / `'Showing Women and unisex listings.'`.
- `CHANGEREPORT.md`: Prepended Prompt Entry.

**Verification Results:**
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Passed.
- `node --test tests/*.test.mjs`: 6/6 passed.

---

## Prompt Entry — `2026-11-24`: Full Desktop & Mobile Role Audit Fixes (Customer, Admin & Salon Owner)

**Objective:** Run a full desktop (`1280x720`) and phone (`390x844`) browser audit across Customer, Admin, and Salon Owner roles, verify all backend/database connections, and fix every discovered UI/API bug.

**Modified Files (`branch-release-54ba3db`):**
- `backend/app/api/v1/partners.py`: Added `_ensure_default_availability()` so `GET /api/v1/partners/availability` and `POST /api/v1/partners/availability/toggle` persist default `Mon`–`Fri` rows before toggling weekend days, preventing rapid toggles of `Sat` from wiping `Mon`–`Fri`.
- `src/app.js`:
  - Fixed Shop `Add to Bag` / `Added` button `aria-label` so it uses plain text (`ariaBtnText`) instead of raw `<svg>` HTML.
  - Updated Admin Overview initial loading copy (`Loading applications...`) so it does not flash `Applications unavailable` before initial fetches resolve.
  - Fixed duplicate Admin Users heading (`Users & Role Management`).
  - Cleared stale `#admin` URL hash when non-admin roles sign in via `applyPostAuthNavigation()`.
- `styles.css`:
  - Shifted desktop `.toast` to `top: 84px` so notifications do not occlude top-right header action buttons.
  - Refined `.icon-button b` (`top: 6px; line-height: 1;`) to prevent top-edge badge clipping on `390x844` mobile header.
- `CHANGEREPORT.md`: Prepended Prompt Entry for the Desktop/Phone audit fixes.

**Verification Results:**
- Backend & DB health checks: HTTP `200 OK` across `/health/live` and all 8 `women`/`men` catalog APIs.
- Desktop (`1280x720`) & Phone (`390x844`) QA across Customer, Admin, and Salon Owner: 0 failed network requests, 0 JS console errors, 0 horizontal overflow.
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Passed.
- `node --test tests/*.test.mjs`: 6/6 passed.

---

## Prompt Entry — `2026-11-24`: Auth Page Viewport Alignment & Bottom-Clipping Fix

**Objective:** Fix vertical overflow and bottom-edge clipping on the Auth page (`http://127.0.0.1:5173/`) so the left hero panel (`GLAMGO✦`, `Your beauty. Your way.`, `One account for every side of beauty.`) and right sign-in panel align cleanly within `100vh`.

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`:
  - Updated `.auth-layout` with `align-items: stretch` and `.auth-image` with `position: sticky; top: 0; height: 100vh; min-height: 540px; overflow: hidden;`.
  - Added `.auth-image img` (`position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center;`) so the background image never stretches the container taller than the viewport.
  - Updated `.auth-image::after` to a subtle bottom-weighted gradient and refined `.auth-image-copy` (`inset: 36px 8% 48px 8%`), `h1` (`clamp(44px, 4.6vw, 76px)`), and `p`.
  - Updated `.auth-panel` (`display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 36px 32px;`) and tightened `.auth-box h2` / `> p` spacing.
  - Updated the mobile media query for `.auth-image` (`position: relative; top: auto; min-height: 230px; height: 230px;`) and `.auth-panel` (`min-height: auto; padding: 32px 20px;`).
- `CHANGEREPORT.md`: Prepended Prompt Entry for the Auth alignment fix.

**Verification Results:**
- `npm --prefix "d:\PROJECTS\Glamgo 4\branch-release-54ba3db" run build`: Vite production build succeeded in 2.04s.
- Browser verification (`http://127.0.0.1:5173/#home` at `1280x720`): Confirmed zero bottom clipping (`One account for every side of beauty.` ends at `645.60px` inside `720px` viewport) and centered right-hand sign-in form; screenshot saved to `auth_aligned.png`.

---

## Prompt Entry — `2026-11-23`: Production OTP Security Hardening (Removed On-Screen Code Display & Auto-Typing)

**Objective:** Secure the OTP login system for production by removing all dev-helper on-screen code displays, auto-typing, prefilled input values, and "Auto-fill" buttons, ensuring OTP codes are delivered exclusively to the user's physical inbox.

**Changes:**
1. **Frontend (`src/app.js`):**
   - Removed dev `hint` callout banner (`auth-otp-callout`) and `Auto-fill` button from the modal.
   - Removed OTP prefilling: input field is rendered completely blank (`value=""`) requiring manual entry.
   - Updated copy to instruct the user: *"Please check your email inbox and enter the 6-digit verification code below."*
   - Updated toast notifications to avoid leaking the code: *"Verification code sent to your email. Please check your inbox."*
2. **Backend (`backend/app/core/config.py` & `backend/app/api/v1/auth.py`):**
   - Changed `ALLOW_DEV_OTP_ECHO` default to `False`.
   - Hardened `_allow_dev_code_echo()`: strictly requires explicit environment flag.
   - Updated `/api/v1/auth/otp/email/request` and `/api/v1/auth/otp/request` to omit `otp` and `dev_otp` from API JSON responses in normal operation.
3. **Tests (`backend/tests/test_email_otp.py`):**
   - Updated test runner to explicitly enable dev echo via fixture monkeypatch for test assertions while keeping production and dev environments secure.

**Verification Results:**
- `python -m pytest backend/tests/test_email_otp.py`: 5 passed in 29.18s.
- `node --test tests/*.test.mjs`: 6 passed.
- `npm run build`: Vite production bundle generated cleanly in 2.35s.
- Live API response verified: `{"message": "Verification code sent to shatwik7@gmail.com. Please check your inbox.", "email": "shatwik7@gmail.com"}` (no OTP field).

---

## Prompt Entry #21 — `2026-11-23`: Port Interactive Leaflet Location Map & Search Autocomplete (`release/54ba3db`)

**Prompt Summary:** Bring back `main`'s interactive Leaflet map picker and live location search suggestions inside the Location modal (`#location-picker-map` and `#location-autocomplete-list`) into `release/54ba3db`.

**Modified Files (`branch-release-54ba3db`):**
- `package.json`, `package-lock.json`: Installed `leaflet` dependency.
- `src/app.js`: Added lazy `loadLeaflet()`, `destroyActiveMaps()`, `addTileLayerWithFallback()`, `searchLocationSuggestions()` (Photon + Nominatim fallback), `mountLocationPickerMap()` (with click-to-drop-pin reverse geocoding), `location-pick` handler, updated `map-locate`, `#location-search-input` debounced autocomplete + `pointerdown`/`focusout`/`Escape` handling, and updated `modal()`/`render()` lifecycle for `state.modal === 'location'`.
- `styles.css`: Added `.gg-map-pin-wrap`, `.gg-map-pin`, `.gg-map-pin-active`, `.gg-location-map-bar`, `.gg-map-modal`, `.gg-locate-btn`, `.gg-loc-field`, `.gg-loc-dropdown`, `.gg-loc-option`, `.gg-loc-status`, and responsive `<= 700px` map sizing.
- `CHANGEREPORT.md`: Prepended Prompt Entry #21.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c branch-release-54ba3db/src/app.js` -> exited `0`.
- `npm --prefix "branch-release-54ba3db" run build` -> exited `0` (`vite build` v7.3.7, `14 modules transformed`, lazy `leaflet` chunk built in `3.00s`).
- Live Browser Verification (`http://127.0.0.1:5173/#home` at `1280x800`) -> `#location-picker-map` mounted Leaflet (`.leaflet-container` + `.gg-map-pin-active`), typing `"Indiranagar"` rendered 5 `.gg-loc-option` suggestions in `#location-autocomplete-list`, selecting an option + submitting `#location-form` updated the header and discovery bar cleanly with `0` JS console errors and `0` failed network requests.

---

## Prompt Entry #20 — `2026-11-23`: Simplify Customer Experience Across Landing, Header, Discovery, Filters & Details (`release/54ba3db`, Local)

**Prompt Summary:** Simplify the GlamGo customer experience across desktop and mobile (`1440px`, `1280px`, `768px`, `390px`) using XtremeX-style layout clarity while strictly preserving GlamGo's ivory/cream/charcoal/champagne/terracotta palette, typography, marketplace framing, and API-driven functionality (local preview first, uncommitted/unpushed).

**Modified Files (`branch-release-54ba3db`):**
- `src/public-landing.js`, `public-landing.css`: Simplified public partner-first landing page to one clear main headline, concise marketplace copy, one primary partner CTA (`Apply as a Partner`), returning-visitor link (`Return to <experience>`), all 3 partner registration paths (`Salon Owner`, `Professional`, `Product Seller`), and visible customer paths to Home, Salons, and Shop; removed decorative captions, overlay image notes, number badges, and redundant sections.
- `src/app.js`: Removed generic announcement banner and decorative subnav tag; added direct desktop `.exp-switcher` and mobile `.mobile-exp-bar` (`Home`, `Salons`, `Shop`); compacted mobile header and moved secondary actions (including Partner Portal) into accessible `#mobile-menu-drawer` (`role="dialog"`, `aria-modal="true"`, Esc/Tab focus handling); harmonized desktop `.subnav` with mobile `.mobile-bottom`; streamlined discovery cards (real API data only, no fabricated ratings/distances/hours/availability); unified all 3 experiences (`Home`, `Salons`, `Shop`) with a collapsible `.filter-toggle-pill` (`Show filters` / `Hide filters`), left `.filter-sidebar` on desktop + `#exp-filter-drawer` on mobile (`Sort by` including A-Z/Z-A/price, `Category`, `Availability` checkboxes on Shop, `Collection`/`Brand` on Shop, `Distance` on Salons, `Price` From/To ₹ inputs across all 3), and visible `.active-filters` chips; added product-only Quick View eye button (`quick-view` modal) and `.product-quick-overlay` bottom hover quick-variant add card; added clear step icons (`spark`, `user`, `calendar`, `check`) and structured `.step-head` cards to `#how`; refined Service/Salon/Product detail views, step-by-step Booking flow (with availability disclaimer and distinct `pending`/`expired`/`cancelled`/`confirmed`/`completed` states), and Cart/Checkout states.
- `public/assets/home-editorial.webp`: Converted directly from native full-resolution `D:\DOWNLOADS!!!!\Calm Linen Spa Facial Scene.png` (`1536x1024` PNG, `2531.4 KB`) to WebP (`1536x1024`, `395.9 KB`, `quality=95`, zero upscaling/downscaling).
- `styles.css`: Styled compact desktop/mobile headers, experience switchers, mobile drawer, 2-column mobile grids, `.filter-toggle-pill`, sticky collapsible `.filter-sidebar` & `.collection-layout.with-filters`, `.price-range-inputs`, product-only `.product-quick-view-btn`, `.product-quick-overlay` (`@media (hover: hover)` desktop reveal), and `.quick-view-modal`, calm detail/booking/cart/checkout layouts, `.how-section` `.step-head`/`.step-icon` cards with minimal staggered `step-fade-up` + subtle hover lift/progress bar, matched `.home-hero` / `.salon-hero` / `.shop-hero` desktop proportions via absolute `inset: 0` hero image positioning (with `.hero-visual img` centered for the 3:2 hero photo), `:focus-visible` outlines, `overflow-x: clip` zero-overflow rules, and `prefers-reduced-motion` support across `1440px`, `1280px`, `768px`, and `390px`.
- `CHANGEREPORT.md`: Prepended Prompt Entry #20.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js`, `node -c src/public-landing.js` -> exited `0`.
- `npm run build` (`vite build`) -> exited `0` (`dist/assets/index-CX15aJ0J.css` `108.53 kB`, `dist/assets/index-BQCPqAVN.js` `239.38 kB`).
- Browser QA at `1440px`, `1280px`, `768px`, and `390px` against `http://127.0.0.1:5173/` -> zero horizontal overflow (`scrollWidth <= innerWidth`), zero `pageerror`s/JS console errors (only 1 pre-existing 404 for `/favicon.ico`), reduced-motion verified, and all flows verified (landing, experience switchers, search/location, mobile menu drawer, mobile filter drawer keyboard/Esc/focus-return/Apply/Reset, product/service/salon details, wishlist, cart quantity updates, isolated booking review/statuses & checkout summary without live payments or real bookings).

---

## Prompt Entry #19 — `2026-11-23`: Commit & Push Booking Payment-State Lifecycle, Service Detail & Landing Updates (`release/54ba3db`)

**Prompt Summary:** Inspect, record, commit, and push the user's backend booking payment-state & expiry lifecycle changes, API-driven frontend/service-detail & public landing updates, and updated test suites on `release/54ba3db`.

**Added / Modified Files (`branch-release-54ba3db`):**
- `backend/app/api/v1/bookings.py`: Bookings start in `BookingStatus.PENDING` (`payment_status="pending"`, `arrival_otp=None`), invoke `expire_unpaid_bookings(db)` on create/list, lock booking rows with `.with_for_update().populate_existing()` on status updates, return `409` if cancelling a pending booking with an existing `PaymentTransaction`, and return `400` if confirming/completing an unpaid booking.
- `backend/app/api/v1/partners.py`: Added `.with_for_update().populate_existing()` row locking plus pending-payment cancellation (`409`) and unpaid confirmation/completion (`400`) guards on professional and salon booking status updates.
- `backend/app/api/v1/payments.py`: Locked target booking rows in `_resolve_payment_target`, promoted `PENDING -> CONFIRMED` and generated `arrival_otp` upon capture inside `_apply_capture_in_tx`, returned `409` on concurrent `initiating` booking payment attempts, and preserved `initiating` booking `PaymentTransaction` rows on gateway errors for reconciliation.
- `backend/app/services/booking_expiry.py`: *(new)* Added `expire_unpaid_bookings()` to expire unpaid `PENDING` holds older than `BOOKING_HOLD_MINUTES` that have no associated `PaymentTransaction`.
- `backend/app/core/config.py`: Added `BOOKING_HOLD_MINUTES = 15` and `BOOKING_EXPIRY_INTERVAL_SECONDS = 60`.
- `backend/app/main.py`: Added background `_booking_expiry_loop()` task in FastAPI `lifespan`.
- `backend/app/services/maintenance_runner.py`: Added `expire-bookings` maintenance task calling `expire_unpaid_bookings(db, dry_run=dry_run)`.
- `backend/tests/test_booking_payment_state.py`: *(new)* Added isolated SQLite tests for booking pending-until-capture state and expiry exclusion rules.
- `tests/test_bookings.py`, `tests/test_customer_phase3.py`, `tests/test_partner_phase4.py`, `tests/test_phase13_consumer.py`: Updated booking assertions/flows to reflect pending-until-paid booking states.
- `src/app.js`: Removed hardcoded `DEFAULT_SERVICES`/`DEFAULT_PROFESSIONALS`/`localStorage` catalog cache, added `service-detail` routing + listing review fetching, added unavailable-cart-item checkout guards, and updated booking creation/Razorpay verification state sync (`apiGetMyBookings()`).
- `src/public-landing.js`, `public-landing.css`: Added customer discovery goals grid (`.public-discovery`, `.public-goals`) and 3-step customer how-it-works section (`.public-customer-how`).
- `styles.css`: Added `.service-detail`, `.listing-image-button`, `.salon-profile-image`, `.unavailable-cart-items`, mobile `.subnav` horizontal scroll, and `prefers-reduced-motion` rules.
- `CHANGEREPORT.md`: Prepended Prompt Entry #19.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/api.js`, `node -c src/app.js`, `node -c src/public-landing.js` -> exited `0`.
- `.\.venv\Scripts\python.exe -m compileall -q backend tests` (with `branch-release-54ba3db` CWD) -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `996ms`.
- `.\.venv\Scripts\python.exe -m pytest branch-release-54ba3db/backend/tests/test_booking_payment_state.py -q` -> `2 passed` (isolated SQLite; `tests/test_bookings.py` errored at setup because local PostgreSQL on `127.0.0.1:5439` was not running).

---

## Prompt Entry #18 — `2026-11-22`: Update Home Beauty Hero & Auth Sign-In Left Panel Imagery (`release/54ba3db`)

**Prompt Summary:** Convert and deploy the two custom realistic editorial photographs into `public/assets/auth-editorial.webp` (Auth left panel) and `public/assets/home-editorial.webp` (Home Beauty Hero) and wire `AUTH_IMG` in `src/app.js`.

**Added / Modified Files (`branch-release-54ba3db`):**
- `public/assets/auth-editorial.webp`: Created WebP (`width <= 1000`, `quality: 85`) from uploaded warm-taupe vanity photograph (`media_1795350209198_f08d23a5.jpg`) with calm negative space on the left for white editorial typography.
- `public/assets/home-editorial.webp`: Updated WebP (`width <= 1000`, `quality: 85`) from uploaded natural-daylight at-home facial mask photograph (`media_1795350218626_4ef9c83b.jpg`).
- `src/app.js`: Added `AUTH_IMG = './assets/auth-editorial.webp'` and updated `auth()` to render `AUTH_IMG`.
- `CHANGEREPORT.md`: Prepended Prompt Entry #18.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `1.26s` (`dist/index.html` `1.40 kB`, `dist/assets/index-D8631_dt.css` `108.70 kB`, `dist/assets/index-6yoqn67I.js` `232.90 kB`).

---

## Prompt Entry #17 — `2026-11-22`: Replace Nails Image with Custom AI-Generated Editorial Asset (`release/54ba3db`)

**Prompt Summary:** Convert and deploy the user's newly generated editorial almond-gel manicure image as `public/assets/cat-nails.webp`.

**Modified Files (`branch-release-54ba3db`):**
- `public/assets/cat-nails.webp`: Replaced with `640x480` WebP (`quality: 85`) converted from the custom editorial manicure image (`media_1795349293172_9d63ba74.jpg`).
- `CHANGEREPORT.md`: Prepended Prompt Entry #17.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `1.22s` (`dist/index.html` `1.40 kB`, `dist/assets/index-D8631_dt.css` `108.70 kB`, `dist/assets/index-K_iUKb2H.js` `232.87 kB`).

---

## Prompt Entry #16 — `2026-11-22`: Replace Nails Category Image with Centered Luxury Manicure Asset (`release/54ba3db`)

**Prompt Summary:** Replace the low-framing Nails photo with a clear, centered luxury nude gel manicure photograph across the `#categories` grid.

**Added / Modified Files (`branch-release-54ba3db`):**
- `public/assets/cat-nails.webp`: Added local optimized `640x480` WebP luxury gel manicure photograph (visually inspected centered framing).
- `src/app.js`: Pointed `homeCategoryImages.Nails` to `./assets/cat-nails.webp`.
- `styles.css`: Removed the temporary `cat-4` vertical `object-position` offset now that `cat-nails.webp` is naturally centered.
- `CHANGEREPORT.md`: Prepended Prompt Entry #16.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `949ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-D8631_dt.css` `108.70 kB`, `dist/assets/index-K_iUKb2H.js` `232.87 kB`).

---

## Prompt Entry #15 — `2026-11-22`: Align Nails Photo, Bold Icon-Only Back Buttons, and Role-Specific Partner Registration (`release/54ba3db`)

**Prompt Summary:** Align the `Nails` category crop properly, convert verbose `← Back to ...` buttons across all views to a bold icon-only back button (desktop & phone), and tailor the `Registration` form individually for Professional, Salon Owner, and Product Seller (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`: Centered `Nails` (`cat-4`) crop (`object-position:center 82%`) so fingertips are framed properly; styled `.back-link` as a bold icon-only `40x40` control (`stroke-width:2.4`) on desktop and mobile.
- `src/app.js`: Added `backButton()` helper and replaced all `.back-link` text buttons (`salonDetail`, `productDetail`, `checkoutPage`, `trackingPage`); split `Registration` tab in `partnerPage()` into distinct role-specific forms (`regConfig`) for **Salon Owner**, **Product Seller**, and **Professional**.
- `CHANGEREPORT.md`: Prepended Prompt Entry #15.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `675ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-COJ7ozaK.css` `108.77 kB`, `dist/assets/index-KAgxSWFe.js` `232.89 kB`).

---

## Prompt Entry #14 — `2026-11-22`: Add Editorial Category Photos to Home Beauty Category Cards (`release/54ba3db`)

**Prompt Summary:** Generate and add category-specific beauty photographs across all 8 Home Beauty `#categories` tiles (`Hair`, `Skin`, `Waxing`, `Threading`, `Nails`, `Makeup`, `Spa`, `Packages`) (kept uncommitted locally for inspection).

**Added / Modified Files (`branch-release-54ba3db`):**
- `public/assets/cat-hair.webp`, `public/assets/cat-waxing.webp`, `public/assets/cat-makeup.webp`: Converted & optimized freshly generated 4:3 luxury editorial photography (`640x480` WebP) via `sharp`.
- `src/app.js`: Added `homeCategoryImages` inside `homePage()` mapping all 8 Home Beauty categories (local `.webp` assets for `Hair`, `Waxing`, `Makeup`; curated editorial photography for `Skin`, `Threading`, `Nails`, `Spa`, `Packages`) and rendered `<img>` inside `.category-art`.
- `styles.css`: Added `.home-categories .category-art` (`132px` desktop / `96px` mobile) and `object-fit:cover` hover scale rules.
- `CHANGEREPORT.md`: Prepended Prompt Entry #14.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `699ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-D1-hTmZn.css` `108.32 kB`, `dist/assets/index-BKbdnvdV.js` `230.33 kB`).

---

## Prompt Entry #13 — `2026-11-22`: Align Category Filter & Sort Toolbar Across All 3 Consumer Pages (`release/54ba3db`)

**Prompt Summary:** Prevent category chips (such as `Packages` on `#home`) from wrapping awkwardly onto a second row beside the Sort control, aligning `.listing-tools` cleanly on a single row across Home Beauty, Salons, and Beauty Store (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`: Appended unified `.listing-tools`, `.filter-row`, `.filter-chip`, and `.sort-label` alignment rules (single horizontally scrollable pill rail paired on baseline with Sort on desktop; stacked full-width baseline with horizontal chip scroll on mobile `<=700px`).
- `CHANGEREPORT.md`: Prepended Prompt Entry #13.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `698ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-BuPmfBK4.css` `107.98 kB`, `dist/assets/index-DeK8HSfT.js` `230.03 kB`).

---

## Prompt Entry #12 — `2026-11-22`: Remove Unnecessary Decorative Stars Across Frontend (`release/54ba3db`)

**Prompt Summary:** Remove unnecessary decorative `✦` stars and emojis across frontend surfaces while retaining the `GLAMGO✦` brand wordmark and star ratings (`★`) (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Removed decorative `✦` from header/mobile navigation buttons (`Command Centre`, `Salon & Partner Portal`, `Admin Command Centre`), Partner/Admin `.dash-intro` banners, and Seller Order item lines; replaced the 4-point star `icons.spark` SVG path with a minimalist beauty-droplet icon (`<path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0L12 2.7Z"/>`).
- `src/public-landing.js`: Replaced decorative `✦` separators in `.public-announcement` and `.public-intro-strip` with subtle `·` separators.
- `CHANGEREPORT.md`: Prepended Prompt Entry #12.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` and `node -c src/public-landing.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `701ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-CnEjqyJa.css` `106.91 kB`, `dist/assets/index-DqVhkW5P.js` `230.03 kB`).

---

## Prompt Entry #11 — `2026-11-22`: Immediate UI Sync, State Persistence & Input Validation Across Partner Mutations (`release/54ba3db`)

**Prompt Summary:** Fix Professional `Services & pricing` UI refresh delay, Seller `Inventory & stock` persistence/UI sync & validation, and persist fetched partner workspace data to `localStorage` so reloads never flash stale state (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Added `persist()` inside `loadPartnerData()` after loading live workspace feeds; updated `partner-pro-assign-service`, `partner-pro-unlink-service`, `partner-stock-update`, and `partner-listing-update` to validate inputs (`stock >= 0`, `price > 0`), update `state` & `localStorage` immediately, and `render()` before awaiting background refresh.
- `CHANGEREPORT.md`: Prepended Prompt Entry #11.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `681ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-CnEjqyJa.css` `106.91 kB`, `dist/assets/index-DtgexQnE.js` `230.21 kB`).

---

## Prompt Entry #10 — `2026-11-22`: Partner KPI Rendering, Salon Owner Overview Hardening, Users Search & Mobile Select Polish (`release/54ba3db`)

**Prompt Summary:** Fix the 3 dashboard issues identified during the 4-dashboard QA audit across desktop and mobile (`390x844`) viewports (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `src/app.js`: Updated `partnerPage()` to prefer `overview.metrics` and `overview.bookings`/`overview.orders` with safe fallbacks so live KPIs and recent activity render immediately across Professional, Salon Owner, and Product Seller dashboards instead of blanking to `—`; added `render()` immediately after `partner-seller-product-form` creation; added `data-dashboard-search="tbody tr"` to `#admin-user-search` in Admin `Users & accounts`.
- `backend/app/api/v1/partners.py`: Hardened Salon Owner `get_partner_overview` to sum `float(b.price or 0)`, query `SalonStaff` count directly instead of lazy-loading `salon.staff`, return `1 if salon else 0` branches, and serialize booking status safely.
- `dashboards.css`: Styled `.dash-mobile-nav select` inside `@media(max-width:700px)` with `appearance:none` and an inline SVG right-aligned chevron so the dropdown arrow never wraps onto a second line.
- `CHANGEREPORT.md`: Prepended Prompt Entry #10.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` and `..\.venv\Scripts\python.exe -m compileall -q backend` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `690ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-CnEjqyJa.css` `106.91 kB`, `dist/assets/index-CpGf3tHU.js` `229.18 kB`).

---

## Prompt Entry #9 — `2026-11-22`: Mobile/Phone UI & Drawer Audit Fixes (`release/54ba3db`)

**Prompt Summary:** Audit all views and buttons on phone viewport (`390x844`) at `http://127.0.0.1:5173/` and fix mobile drawer positioning, modal/drawer dismissal, mobile toast placement, Auth brand contrast, and guest scroll reset (kept uncommitted locally for inspection).

**Modified Files (`branch-release-54ba3db`):**
- `styles.css`: Inside `@media(max-width:700px)`, updated `.mobile-menu` to `position:fixed;bottom:57px` above the mobile bottom nav (`max-height:calc(100dvh - 120px)`, `overflow-y:auto`), positioned `.toast` at `bottom:68px` so toasts do not cover the header or Auth `GLAMGO ✦` logo, and set white text with subtle shadow on `.auth-image-copy .wordmark.light`.
- `src/app.js`: Closed `state.mobileMenu` and `state.menu` when opening modals (`location`, `search-open`, `salon-date`, `notifications`) or navigating (`account*`, `guest-browse`), added `window.scrollTo({top:0,behavior:'instant'})` on `guest-browse`, and updated `keydown` `Escape` handling to dismiss `state.mobileMenu` and `state.menu` alongside `state.modal`.
- `CHANGEREPORT.md`: Prepended Prompt Entry #9.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/app.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `8 modules transformed`, built in `626ms` (`dist/index.html` `1.40 kB`, `dist/assets/index-D6rkC3na.css` `106.54 kB`, `dist/assets/index-BytCJ5zF.js` `228.78 kB`).

---

## Prompt Entry #8 — `2026-11-22`: Proxy Local Vite `/api` Dev Requests to Live Backend & Surface HTTP Error Statuses (`release/54ba3db`)

**Prompt Summary:** Fix `"An unexpected error occurred."` during sign-in on local Vite preview (`http://127.0.0.1:5173/`) caused by `/api` proxying to an unstarted local port `8000`.

**Modified Files (`branch-release-54ba3db`):**
- `vite.config.js`: Updated dev proxy target to `process.env.VITE_DEV_PROXY_TARGET || 'https://glamgo-backend-lqn6.onrender.com'` (`secure: true`, `changeOrigin: true`) so local `npm run dev` connects seamlessly to the live backend (overridable via `VITE_DEV_PROXY_TARGET` for local FastAPI testing).
- `src/api.js`: Improved non-JSON HTTP error fallback from generic `"An unexpected error occurred."` to `"Backend server unavailable right now. Please try again."` (`>=502`) or `"Request failed (HTTP <status>)"`.
- `CHANGEREPORT.md`: Prepended Prompt Entry #8.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/api.js` -> exited `0`.
- `npm run build` (`vite build` v7.3.7) -> `dist/index.html` (`1.40 kB`), `dist/assets/index-DUicoJ7f.css` (`95.49 kB`), `dist/assets/index-frQmjaXQ.js` (`218.86 kB`), `7 modules transformed`, built in `577ms`.

---

## Prompt Entry #7 — `2026-11-22`: Wire Backend-Driven Features in Frontend Logic Without Visual Redesign (`release/54ba3db`)

**Prompt Summary:** Expose the backend capabilities ported from `main` (multi-city catalog scoping & GPS/Haversine distance sorting, password reset & Mobile OTP auth flows, booking add-ons / arrival PIN / 1-tap reschedule, and referral/gift-card wallet credits) inside `branch-release-54ba3db`'s frontend logic while keeping all existing visual styles (`styles.css`), page layouts, and local WIP `public-landing` files intact. Commit and push skipped at user request for local inspection first.

**Modified Files (`branch-release-54ba3db`):**
- `src/api.js`: Added `apiRequestPasswordReset`, `apiConfirmPasswordReset`, `apiRequestMobileOtp`, `apiVerifyMobileOtp`, `apiGetCatalogSalons`, `apiGetMyRewards`, `apiRedeemRewardCode`, `apiRescheduleBooking`, `apiVerifyBookingArrivalOtp`; updated `apiGetServices`, `apiGetProfessionals`, and `apiGetSalons` to pass `city` and `lat`/`lng`/`max_distance_km` params to `/api/v1/catalog/*`.
- `src/app.js`:
  - **Multi-City & Geo Distance (`MAIN-01`, `MAIN-04`):** Added multi-city defaults (`Mumbai`, `Bengaluru`, `Delhi`), `mergeCatalogWithCityDefaults`, `AREA_COORDS`, `normalizeCity()`, `resolveUserCoords()`, `haversineKm()`, `NEAR_SALON_RADIUS_KM`, `enrichSalonWithDistance()`, `reverseGeocodeCoords()`, `isServiceAvailableInCity()`, `isProAvailableInCity()`; wired `loadCatalogFeeds()`, `homePage()`, `salonPage()`, `salonCard()`, `salonDetail()`, `search` modal (`(Outside <City>)`), and `location` modal (GPS `map-locate` + multi-city suggestions + `.filter-chip` distance filters & `Nearest first` sort) using existing styles.
  - **Auth Lifecycle (`MAIN-02`):** Added inline `Email & Password` | `Mobile OTP` mode pills (`.filter-chip`), `Forgot password?` action in `.auth-switch`, and `auth-otp-request-form`, `auth-otp-verify-form`, `auth-reset-request-form`, `auth-reset-confirm-form` handlers inside `.auth-box`.
  - **Booking Upgrades (`MAIN-03`):** Added `BOOKING_ADDONS` toggles in `bookingModal()` (passing `addons` in `apiCreateBooking`), `arrival_otp` display in `bookingSuccess()` & `My bookings`, `1-tap Reschedule` + `booking-reschedule` modal (`apiRescheduleBooking`), and `Verify Arrival PIN` + `pro-verify-otp` modal (`apiVerifyBookingArrivalOtp`) inside `partnerPage()`.
  - **Wallet Credits & Rewards (`MAIN-05`):** Hydrated `walletCredits` and `referralCode` via `apiGetMyRewards()` on login/init; added wallet balance, referral code display, and `reward-redeem-form` inside `Coupons & rewards`; added `Apply GlamGo Wallet Credit` toggle (`checkout-toggle-credit`) and `apply_wallet_credit` payload support in `checkoutPage()` / `place-order`.
- `CHANGEREPORT.md`: Prepended Prompt Entry #7.

**Checks Run & Observed Results (`branch-release-54ba3db`):**
- `node -c src/api.js`, `node -c src/app.js`, `node -c src/public-landing.js` -> exited `0` (all passed).
- `npm run build` (`vite build` v7.3.7) -> `dist/index.html` (`1.40 kB`), `dist/assets/index-DUicoJ7f.css` (`95.49 kB`), `dist/assets/index-CbNEGz52.js` (`218.78 kB`), `7 modules transformed`, built in `583ms`.

**Git Status / Push Status:**
- Intentionally uncommitted & not pushed per user selection (`Wait — do not commit or push yet; I want to inspect locally first`), preserving WIP `index.html`, `public-landing.css`, and `src/public-landing.js`.

---

## Prompt Entry #6 — `2026-11-22`: Port All Non-Frontend Upgrades, Security Hardening & Tests from `main` to `release/54ba3db`

**Prompt Summary:** Sync all non-UI/UX backend, database migration, security, CI/CD, edge config, and test suite improvements from `main` (`000acf6`) into `release/54ba3db` while keeping `src/`, `styles.css`, `index.html`, and all frontend UI/UX untouched.

### Files Added / Synced from `main`
- **Backend & Migrations (`backend/`):**
  - Ported durable refund ledger & constraints migration `backend/alembic/versions/06c3f5e92d34_durable_refund_ledger_and_constraints.py`, `backend/app/services/refund_service.py`, `backend/app/services/inventory_backfill.py`, and hardened commerce/payment/order/partner/product logic.
  - Ported Phase 13 multi-city GPS persistence (`ensure_phase13_schema_columns`, `/api/v1/catalog/*`, Haversine distance/city filtering), hardened password reset & Mobile OTP endpoints with in-memory rate-limit fallback, partner approval role activation, booking reschedule / arrival OTP / add-on pricing, referral & gift card wallet redemption, `REDIS_REQUIRED` readiness policy (`main.py`, `redis_client.py`, `config.py`), scoped CORS regex (`glamgo-ricoz` & `glamgo-um5p`), `/metrics` `INTERNAL_MAINTENANCE_TOKEN` gate, and sanitized `/health` responses.
- **Security, Infra & Docs:** Ported `SECURITY.md`, `PRODUCT.md`, `docs/COMMERCE_HARDENING_AND_RELEASE_CHECKLIST.md`, `.github/dependabot.yml`, `.github/workflows/production-ci.yml` (`contents: read`), `scripts/backup_and_restore_verify.py` (`shell=False`), `.env.production.example`, `.env.staging.example`, `render.yaml`, and `vercel.json` (`Strict-Transport-Security` + `Permissions-Policy: geolocation=(self)`).
- **Test Suites (`tests/`):** Ported `test_commerce_hardening.py`, `test_commerce_review_remediation.py`, `test_multi_vendor_phase5.py`, and `test_phase13_consumer.py`.
- **Untouched Frontend:** Zero edits to `src/`, `styles.css`, `index.html`, `package.json`, or `vite.config.js` (WIP files in `branch-release-54ba3db` preserved unstaged).

### Verification
- `compileall -q backend scripts tests` (inside `branch-release-54ba3db`): exited `0`.
- `vercel.json` JSON validation + `git diff --cached --stat main` across all ported paths: byte-identical with `main` (Note: live `pytest` execution in `branch-release-54ba3db` could not connect to local Docker Postgres `127.0.0.1:5439` because Docker Desktop daemon is stopped after host restart).

---

## Prompt Entry #5 — `2026-11-22`: Remove Hardcoded `window.GLAMGO_API_URL` in `index.html` (`release/54ba3db`)

**Prompt Summary:** Fix persistent `"Failed to fetch"` CORS error on `https://glamgo-um5p.vercel.app/` caused by an inline `<script>window.GLAMGO_API_URL = "https://glamgo-backend-lqn6.onrender.com/api/v1";</script>` in `index.html` overriding the `/api/v1` proxy.

### Root Cause & Fix
- **[index.html](index.html):** Removed the hardcoded inline `window.GLAMGO_API_URL` `<script>` block pointing directly to Render.
- **[src/api.js](src/api.js):** Moved `window.location.hostname.endsWith('vercel.app')` to the very first check in `resolveApiBase()` (before `window.GLAMGO_API_URL` and `VITE_API_BASE_URL`) so every `*.vercel.app` deployment routes via same-origin `/api/v1`.

### Verification
- `node -c src/api.js` and `npm run build` passed.

---

## Prompt Entry #4 — `2026-11-22`: Force Same-Origin `/api/v1` Proxy Before `VITE_API_BASE_URL` on `*.vercel.app` (`release/54ba3db`)

**Prompt Summary:** Fix `"Failed to fetch"` on login at `https://glamgo-git-release-54ba3db-byte-efb4.vercel.app/#home` caused by Vercel's project-level `VITE_API_BASE_URL` overriding the same-origin `/api/v1` proxy and triggering a blocked cross-origin `OPTIONS` preflight (`400 Bad Request`) to Render.

### Root Cause & Fix
- **[src/api.js](src/api.js):** Checked `window.location.hostname.endsWith('vercel.app')` **before** reading `import.meta.env.VITE_API_BASE_URL` so Vercel deployments always send login, register, and catalog requests to same-origin `/api/v1` (proxied server-to-server by `vercel.json` to `https://glamgo-backend-lqn6.onrender.com/api/$1`).

### Verification
- `node -c src/api.js` and `npm run build` passed.

---

## Prompt Entry #3 — `2026-11-22`: Fix Cross-Origin CORS Block & Catalog Fallbacks on Vercel Preview Deployments (`release/54ba3db`)

**Prompt Summary:** Fix `"Home treatments catalog unavailable"` on `https://glamgo-git-release-54ba3db-byte-efb4.vercel.app/#home` by routing `*.vercel.app` requests through the same-origin `/api/v1` Vercel rewrite proxy and seeding resilient catalog defaults (`DEFAULT_SERVICES`, `DEFAULT_PROFESSIONALS`, `DEFAULT_SALONS`, `DEFAULT_PRODUCTS`).

### Root Cause & Fix
- **[src/api.js](src/api.js):** In `resolveApiBase()`, when `window.location.hostname.endsWith('vercel.app')`, the client previously bypassed Vercel's `/api/(.*)` proxy in `vercel.json` and made direct cross-origin `fetch()` calls to `https://glamgo-backend-lqn6.onrender.com/api/v1/*`. Because the Render backend's `BACKEND_CORS_ORIGINS` env var does not emit `Access-Control-Allow-Origin` for branch preview subdomains (`glamgo-git-release-54ba3db-byte-efb4.vercel.app`), the browser blocked every catalog request (`/services`, `/professionals`, `/salons`, `/products`). Removed the `hostname.endsWith('vercel.app')` direct-origin override so `resolveApiBase()` returns `/api/v1`, which Vercel proxies server-to-server to `https://glamgo-backend-lqn6.onrender.com/api/v1/$1` with zero CORS restrictions.
- **[src/app.js](src/app.js):** Added `DEFAULT_SERVICES` (8 treatments), `DEFAULT_PROFESSIONALS` (3 specialists), `DEFAULT_SALONS` (3 salons), and `DEFAULT_PRODUCTS` (7 products) fallbacks in `loadCatalogFeeds()` so the storefront always renders a complete catalog immediately even if the Render free-tier backend is cold-starting or unreachable.

### Verification
- `node -c src/api.js`, `node -c src/app.js`, and `npm run build` passed.

---

## Prompt Entry #2 — `2026-11-19`: Change Report Standard & GitHub Sync

**Prompt Summary:** Create `CHANGEREPORT.md` documenting all changes made, maintain `CHANGEREPORT.md` on every future change prompt, and push changes to GitHub.

### Files Added / Modified
- **[CHANGEREPORT.md](CHANGEREPORT.md)** *(new)* — Established this persistent change ledger covering the full `7506b73` commerce-hardening implementation and branch synchronization to `origin/master`, `origin/main`, and `origin/fix/commerce-hardening`.

---

## Prompt Entry #1 — `2026-11-19`: Multi-Vendor Commerce, Payments, Inventory, Refunds & Security Hardening

**Base Commit:** `7e0e8e3`  
**Implementation Commit:** `7506b73` (`29 files changed, +4,314 / -633 lines` on branch `fix/commerce-hardening`, fast-forward merged into `master` & `main`)

### 1. Configuration, Secrets & Maintenance Automation
- **[render.yaml](render.yaml):** Removed literal `DATABASE_URL`, `RAZORPAY_KEY_ID`, and `RAZORPAY_WEBHOOK_SECRET` values and switched them to `sync: false`; added `INTERNAL_MAINTENANCE_TOKEN` (`generateValue: true`).
- **[.env.staging.example](.env.staging.example)** & **[.env.production.example](.env.production.example):** Replaced sample credentials with unmistakably nonfunctional placeholders and documented `INTERNAL_MAINTENANCE_TOKEN`. *(Note: removing values from `render.yaml` prevents future `HEAD` exposure but does not rotate live secrets or rewrite prior commits; rotate via environment variables only as documented in [docs/COMMERCE_HARDENING_AND_RELEASE_CHECKLIST.md](docs/COMMERCE_HARDENING_AND_RELEASE_CHECKLIST.md).)*
- **[backend/app/core/config.py](backend/app/core/config.py):** Added `INTERNAL_MAINTENANCE_TOKEN: str = ""`.
- **[backend/app/core/logging_config.py](backend/app/core/logging_config.py):** Added `"internal_maintenance_token"` and `"x-maintenance-token"` to `JSONLogFormatter.SENSITIVE_KEYS`.
- **[backend/app/api/deps.py](backend/app/api/deps.py):** Implemented `require_maintenance_auth` validating either `X-Maintenance-Token` (`hmac.compare_digest`) or an Admin Bearer JWT (rejects missing/wrong credentials with `401` and non-admin JWTs with `403`).
- **[backend/app/api/v1/api.py](backend/app/api/v1/api.py):** Protected `POST /api/v1/internal/inventory/expire-reservations` and `POST /api/v1/internal/escrow/mature` with `Depends(require_maintenance_auth)`.
- **[backend/app/services/maintenance_runner.py](backend/app/services/maintenance_runner.py)** *(new)*: Added runnable CLI/scheduler entry point (`run_maintenance_cycle`) executing `expire-reservations`, `mature-escrow`, or `all`.

### 2. Database Migration, ORM Models & Schemas
- **[backend/alembic/versions/05b2e4d81c23_unify_commerce_variants_refunds_and_constraints.py](backend/alembic/versions/05b2e4d81c23_unify_commerce_variants_refunds_and_constraints.py)** *(new)*:
  - Extended PostgreSQL `returnstatus` enum with `REFUND_PENDING` and `REFUND_FAILED`.
  - Added `variant_name` + check constraints `stock >= 0` & `price > 0` on `seller_listings`.
  - Added `order_id`, `variant_name`, `quoted_unit_price` + check constraint `qty > 0` on `inventory_reservations`.
  - Set `orders.payment_status` server default `'pending'` and added `shipping_fee`, `reservation_token` (`uq_orders_reservation_token`), `request_fingerprint`, and `payment_expires_at`.
  - Added `variant_name`, `sku`, `seller_name`, `allocated_discount` on `order_items` (with backfill).
  - Added `idempotency_key`, `request_fingerprint`, `refund_id` (`uq_payment_tx_user_idempotency`) on `payment_transactions`.
  - Added `return_qty` (`return_qty > 0`), `gateway_refund_id`, `refund_status`, `refund_paise`, and `restocked_at` on `return_requests`.
  - Added `refunded_amount` and `reversed_commission` on `seller_escrow_records`.
- **[backend/app/models/catalog.py](backend/app/models/catalog.py)**, **[commerce.py](backend/app/models/commerce.py)**, **[order.py](backend/app/models/order.py)**, **[payment.py](backend/app/models/payment.py):** Updated SQLAlchemy mappings and relationships cleanly to match migration `05b2e4d81c23`.
- **[backend/app/schemas/catalog.py](backend/app/schemas/catalog.py)**, **[commerce.py](backend/app/schemas/commerce.py)**, **[order.py](backend/app/schemas/order.py)**, **[payment.py](backend/app/schemas/payment.py):** Exposed `default_listing_id` & `variant_listings`, return `qty`, `cod_refund_confirmed`, variant/SKU/seller/discount order item snapshots, `shipping_fee`, `reservation_token`, and payment `idempotency_key` / `payment_status`.

### 3. Unified Commerce, Inventory, Refunds & Escrow Engine
- **[backend/app/services/commerce_service.py](backend/app/services/commerce_service.py):**
  - Replaced float arithmetic with integer paise (`to_paise`, `to_rupees`) and largest-remainder apportionment (`allocate_proportionally_paise`) so suborder discounts and totals sum exactly to parent totals.
  - Established `SellerListing.stock` as single transactional stock ledger synchronized to `Product.stock` and `ProductVariant.stock` via `ensure_product_listings` and `sync_product_stock`.
  - Fixed `reserve_inventory` to resolve variants, aggregate duplicate listing/product lines before checking combined quantity, and sort `listing_id`s ascending before acquiring `.with_for_update()` locks.
  - Removed all simulated `completed` payment shortcuts in `checkout_multi_vendor`; online orders start `'pending'` with `payment_expires_at`, COD orders start `'cod_pending'`, duplicate checkouts enforce idempotency fingerprints (`409` on conflict) and `IntegrityError` recovery, and checkout logs a 0-delta `CHECKOUT_DECREMENT` audit entry.
  - Added `_release_reservation_rows` / `release_reservation_hold` and expired unpaid order restocking inside `expire_pending_reservations`.
  - Enforced `IN_TRANSIT` guard and aligned T+7 escrow (`ESCROW_MATURITY_DAYS = 7`) in `deliver_suborder`, transitioning COD orders to `'cod_collected'` on delivery.
  - Implemented proportional net-paid partial-quantity returns in `request_return`, real Razorpay `client.payment.refund(...)` orchestration outside DB locks + two-step COD confirmation (`COD_MANUAL_PENDING` -> `COD_REFUNDED`) + at-most-once `restocked_at` restocking in `decide_return`, and open-return blocking in `mature_escrow_records`.
- **[backend/app/services/seed_service.py](backend/app/services/seed_service.py):** Synchronized seeded catalog products via `CommerceService.ensure_product_listings` and `sync_product_stock`.

### 4. REST Endpoints (`orders`, `payments`, `products`, `partners`)
- **[backend/app/api/v1/orders.py](backend/app/api/v1/orders.py):** Unified `POST /api/v1/orders/` onto `CommerceService.reserve_inventory` + `checkout_multi_vendor` (with pre-reserve idempotency/fingerprint checks and `release_reservation_hold` cleanup on failure), eager-loaded suborders/items/shipments, and surfaced variant/SKU/seller/return/refund metadata in `format_order`.
- **[backend/app/api/v1/payments.py](backend/app/api/v1/payments.py):** Rejected COD and cancelled orders in `_resolve_payment_target`; pre-committed `"initiating"` `PaymentTransaction` before calling Razorpay (releasing DB locks during HTTP I/O, cleaning up synchronous failures, and recovering failed local writes via `SessionLocal()`); handled late captures on expired cancelled orders (stock restore when available or automatic gateway refund `refunded_oos` without overselling); locked webhook lookups and added pre-record reconciliation / `503` retry plus `refund.processed`/`refund.failed` reconciliation.
- **[backend/app/api/v1/products.py](backend/app/api/v1/products.py):** Exposed `default_listing_id` and `variant_listings`, eager-loaded `seller_listings`, and ensured canonical listings on `POST /api/v1/products/`.
- **[backend/app/api/v1/partners.py](backend/app/api/v1/partners.py):** Synced seller product creation, price updates, manual stock updates (`InventoryAuditLog` + `sync_product_stock`), variant additions, multi-vendor order filtering, suborder/T+7 escrow/COD sync in `update_seller_order_status`, and variant/address/payment details in seller suborders & listings.

### 5. Frontend Storefront & Partner Studio
- **[src/api.js](src/api.js):** Added `idempotencyKey` support to `apiCreatePaymentOrder` and optional `qty` to `apiSubmitReturnRequest`.
- **[src/app.js](src/app.js):**
  - Switched cart to composite keys (`productId::variant::listingId`) via `getCartEntries()` so multiple variants and seller offers of the same product coexist.
  - Wired checkout directly to `apiReserveInventory` (`ensureCheckoutReservation`) and `apiMultiVendorCheckout`, showing per-seller packages, seller shipping fees, coupons, and complete payable total before payment while preserving cart, variant, seller listing, coupon, and address index across recoverable payment failures.
  - Updated `account()`, `trackingPage()`, `partnerPage()` (`Orders & fulfillment`, `Returns & refunds` for `REQUESTED`/`REFUND_FAILED`, `Escrow & settlement` using `funds_in_escrow`/`matured_balance_available`/`total_disbursed`/`escrow_batches` and `T+7`), and defaulted Partner Studio role from `state.user.role`.

### 6. Automated Tests & Release Docs
- **[tests/conftest.py](tests/conftest.py):** Added localhost/Docker Postgres safety guard, `INTERNAL_MAINTENANCE_TOKEN` CI default, `maintenance_auth_headers` fixture, and canonical `SellerListing` stock resets.
- **[tests/test_multi_vendor_phase5.py](tests/test_multi_vendor_phase5.py):** Updated 11 Phase 5 tests for mocked Razorpay verification/refunds, `maintenance_auth_headers`, `pack -> ship -> deliver`, and `T+7` (`timedelta(days=8)`) maturity.
- **[tests/test_commerce_hardening.py](tests/test_commerce_hardening.py)** *(new)*: Added 16 hardening tests covering maintenance auth & CLI runner, duplicate-line aggregation, multi-threaded Postgres `threading.Barrier` reservation & checkout/expiry/double-checkout exclusivity, idempotency conflicts, unified `/orders/`, variant coexistence & snapshot immutability, unpaid fulfillment block, COD payment/manual refund workflow, late-capture restore vs OOS auto-refund, pre-record webhook reconciliation & `503` retry, refund failure/retry & webhook settlement, 3-seller integer paise rounding & partial-qty discounted refund math, `T+7` escrow + open-return blocking, and `InventoryAuditLog` reconciliation.
- **[docs/COMMERCE_HARDENING_AND_RELEASE_CHECKLIST.md](docs/COMMERCE_HARDENING_AND_RELEASE_CHECKLIST.md)** *(new)*: Documented confirmed findings, credential rotation instructions (env-var names only), scheduled maintenance options, rollout sequence, and rollback/recovery plan.

---

### Verification Summary (Observed Locally)
- **Pytest Suite:** `78 passed, 0 failed, 0 skipped` (`79.59s`) across all 17 test files against local Postgres 16 + Redis 7 (mocked Razorpay SDK).
- **Fresh-DB Alembic Migration Round-Trip:** Disposable `glamgo_fresh_mig_test` cleanly passed `upgrade head` → `downgrade -1` → `upgrade head` (`05b2e4d81c23`) + `seed_database`.
- **Frontend Production Build:** `npm run build` (`vite build`) succeeded in `937 ms` (`dist/assets/index-XT8A-Zzz.js`: `175.45 kB` / `47.66 kB` gzip; `dist/assets/index-BAyw2fMR.css`: `80.29 kB` / `14.83 kB` gzip).
- **Local Playwright E2E Verification:** `PLAYWRIGHT_E2E_ALL_PASSED` (exit code `0`) against built `dist/` + local FastAPI over local Postgres/Redis across desktop (`1280×768`) and mobile (`375×812`) viewports (with external Razorpay CDN/images stubbed cleanly).
