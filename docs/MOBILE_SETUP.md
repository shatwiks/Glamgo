# GlamGo Mobile App — Setup, Architecture & Store Release Guide

GlamGo’s mobile application packages the shared **Vite 7 + vanilla JavaScript** marketplace (`dist/`) with **Capacitor 8** (`@capacitor/core@8.7.1`, `@capacitor/android@8.7.1`, `@capacitor/ios@8.7.1`), keeping the web application and FastAPI backend as the single source of truth across **At-Home Services**, **Salon & Parlour**, **Beauty Shopping**, **Partner Portals**, and **Admin**.

---

## 1. Supported Toolchain & Prerequisites

| Platform | Required Tools | Current Workspace Status |
| :--- | :--- | :--- |
| **Shared Web Build** | Node.js `>= 20` (tested on `v26.7.0`), npm `>= 10` (`11.19.0`) | Installed & working |
| **Android** | **JDK 21 LTS** (Eclipse Temurin), **Android Studio**, **Android SDK Platform 35/36**, Build-Tools, Platform-Tools (`adb`), Gradle Wrapper | **Not configured on this Windows host** (broken JDK 25 install lacking `lib\jvm.cfg`; `ANDROID_HOME`, `adb`, and `gradle` missing) |
| **iOS** | **macOS**, **Xcode 16+**, **CocoaPods** (`pod install` — required for `capacitor-razorpay` podspec), **Apple Developer Account** | **Prepared only** (Windows host cannot run Xcode/`xcodebuild`/CocoaPods) |

---

## 2. Environment Configuration (No Secrets in Repo)

Capacitor config is generated deterministically from [scripts/prepare-mobile-config.mjs](file:///d:/PROJECTS/Glamgo%204/branch-release-54ba3db/scripts/prepare-mobile-config.mjs) into `capacitor.config.json`.

| Environment | Env File | `CAP_APP_ID` | API Base URL (`VITE_API_BASE_URL`) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Website Dev** | `.env` / `.env.local` | N/A | `/api/v1` (Vite proxy → `127.0.0.1:8000`) | Unchanged |
| **Website Prod** | `.env.production` | N/A | `/api/v1` (Vercel same-origin rewrite → Render) | Unchanged |
| **Android Emulator Dev** | `.env.mobile.emulator.example` → `.env.mobile.emulator.local` | `in.glamgo.app.dev` (provisional) | `http://10.0.2.2:8000/api/v1` | Debug build only (`android/app/src/debug/AndroidManifest.xml` allows `10.0.2.2`, `127.0.0.1`, `localhost` cleartext) |
| **Staging** | `.env.mobile.staging.example` → `.env.mobile.staging.local` | `in.glamgo.app.dev` | `https://<your-staging-backend>/api/v1` | Requires HTTPS + CORS origin allowlisting |
| **Production** | `.env.mobile.production.example` → `.env.mobile.production.local` | Confirm final Bundle/App ID (`in.glamgo.app` or registered domain reverse-DNS) before store submission | `https://glamgo-backend-lqn6.onrender.com/api/v1` | Cleartext traffic disabled (`usesCleartextTraffic="false"` in main `AndroidManifest.xml`) |

> **Important:** Never place Razorpay secrets (`RAZORPAY_KEY_SECRET`), signing keystores (`.jks`, `.keystore`), provisioning profiles, or `.env.mobile.*.local` files into Git. All credential/build artifacts are ignored in `.gitignore`.

---

## 3. Build, Sync & Run Commands

```bash
# Install dependencies
npm install

# Generate launcher icon & splash screen assets (74 Android + 7 iOS PNGs)
npm run cap:assets

# Build web bundle & sync native Capacitor projects
npm run mobile:build:prod        # Production HTTPS API bundle + cap:config + vite build + cap sync
npm run mobile:build:staging     # Staging HTTPS API bundle + cap:config + vite build + cap sync
npm run mobile:build:emulator    # Emulator debug bundle (10.0.2.2:8000) + cap sync

# Open native IDEs
npm run cap:android              # Opens Android Studio on ./android
npm run cap:ios                  # Opens Xcode workspace on ./ios (macOS only)
```

### Connecting Local FastAPI Backend from Android
- **Android Emulator:** Start backend on host (`uvicorn app.main:app --host 0.0.0.0 --port 8000` inside `backend/`) and build with `.env.mobile.emulator.local` (`http://10.0.2.2:8000/api/v1`).
- **Physical Android Device (USB):** Connect via USB (`adb devices`), forward port `adb reverse tcp:8000 tcp:8000`, and set `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1` in `.env.mobile.local` (debug build only).

---

## 4. Architecture & Native Behavior

### 4.1 API & CORS (`src/api.js`, `src/mobile/helpers.js`, `backend/app/core/config.py`)
- Packaged Capacitor apps run inside `https://localhost` (Android) or `capacitor://localhost` (iOS), so relative `/api/v1` paths would fail against local bundled files.
- `resolveMobileApiBase()` keeps `/api/v1` on Vercel (`*.vercel.app`) and localhost Vite dev, while resolving native origins (`https://localhost`, `capacitor://localhost`, `file:`) to `VITE_API_BASE_URL` or the configured HTTPS backend URL.
- `backend/app/core/config.py` adds `"https://localhost"`, `"capacitor://localhost"`, and `"http://localhost"` to `BACKEND_CORS_ORIGINS` (requires backend redeploy to Render/staging before packaged apps talk to hosted APIs).
- `apiRequest()` enforces a 15s `AbortController` timeout (30s for partner document uploads), detects offline transitions cleanly without erasing valid refresh tokens on temporary network drops, and displays a sticky `.offline-status-banner` with a **Retry** action.

### 4.2 Authentication & Token Storage (`src/mobile/storage.js`)
- Access (`glamgo_token`) and refresh (`glamgo_refresh_token`) tokens continue using `localStorage` on web.
- Inside native apps, `initSecureTokenStorage()` hydrates an in-memory cache from `@aparajita/capacitor-secure-storage` (Android Keystore-encrypted SharedPreferences / iOS Keychain) before `init()` checks `tokenStorage.get()`, migrates any pre-existing `localStorage` tokens into Keychain/Keystore, and removes plaintext copies from `localStorage`.
- **Non-shared / device-local state:** `glamgo-state` UI preferences (audience Women/Men, selected experience, cart UI state, local wishlist, filter state, session banner dismissal) are device-local and do **not** sync across browser website and installed native app installs. Authenticated bookings, orders, addresses, rewards, and notifications sync via the FastAPI backend.

### 4.3 Navigation, Safe Areas, Location & Files
- **Back Button (`src/app.js`, `src/mobile/native.js`):** Android hardware back button closes AI chat -> menus/filter drawers -> modals in order, steps back `checkout -> cart -> landing`, blocks accidental exit during active payment (`checkoutBusy` / `bookingBusy`), and uses double-back-to-exit on `landing`.
- **Safe Areas & Keyboard:** `viewport-fit=cover` + CSS `env(safe-area-inset-top/bottom)` pad headers and bottom navigation cleanly; `.keyboard-open` hides fixed bottom bars so inputs stay visible.
- **Location (`src/mobile/location.js`):** Uses `@capacitor/geolocation` foreground permission checks (`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` on Android; `NSLocationWhenInUseUsageDescription` on iOS). No background location permission is requested. Denied/permanently-denied states prompt manual city/area selection without breaking catalog browsing.
- **Files & Links:** External links (`wa.me`, courier tracking, `tel:`, `mailto:`) open via `@capacitor/browser` (`Browser.open`) or native system schemes. Partner document previews render inside an authenticated in-app overlay on native instead of `window.open(blobUrl)`. Download-the-app banners and modals automatically hide when `isNativeApp()` is true.

---

## 5. Payments (Razorpay)

- **Native SDK Bridge:** `src/mobile/payments.js` wraps `capacitor-razorpay@1.3.0` (`Checkout.open`) on native Android/iOS to support native UPI app intents (`GPay`, `PhonePe`, `Paytm`, `BHIM`) while preserving standard Razorpay Web Checkout on desktop/mobile browsers.
- **Server-Side Integrity:** Orders (`apiCreatePaymentOrder`) and signature verification (`apiVerifyPayment`) remain 100% server-side in FastAPI. Only the public `key_id` is passed to client checkout.
- **Testing & Reconciliation:**
  - Always point staging/local test runs at isolated test databases with Razorpay Test keys (`rzp_test_...`). Never point dev tests at production DB/keys.
  - On app resume (`appStateChange` -> `reconcileMobileStateOnResume`), GlamGo re-fetches `/bookings/my` and `/orders/my` to reconcile pending bookings/orders completed while switching out to a UPI app.
- **App Store / Play Billing Policy Note:** GlamGo sells physical beauty products (shipping) and real-world in-person/at-home salon appointments. Under Apple App Store Review Guideline **3.1.5(a)** ("Goods and Services Outside of the App") and Google Play Payments policy, physical goods and offline services use standard third-party payment processors (Razorpay UPI/cards) rather than Apple In-App Purchase or Google Play Billing. Do not introduce digital-only subscriptions inside the app without using native IAP/Play Billing.

---

## 6. Deep Links & Push Notifications

### Deep Links (`src/mobile/helpers.js`)
- Custom scheme `glamgo://...` is wired in both Android (`AndroidManifest.xml`) and iOS (`Info.plist`).
- **Pending Production Verification (Android App Links / iOS Universal Links):**
  - Finalize your production domain and confirmed `CAP_APP_ID`.
  - Uncomment the `android:autoVerify="true"` HTTPS `<intent-filter>` in `android/app/src/main/AndroidManifest.xml` and add `applinks:<yourdomain>` Associated Domains capability in Xcode for iOS.
  - Host `https://<yourdomain>/.well-known/assetlinks.json` (Android SHA-256 keystore fingerprints) and `https://<yourdomain>/.well-known/apple-app-site-association` (Apple Team ID + Bundle ID).

### Notifications (Current Limitation)
- GlamGo currently supports **in-app notifications** (`GET /users/notifications`) fetched on sign-in, pull/resume, and booking/order actions.
- The backend **does not yet** store FCM/APNs device tokens, manage push opt-out endpoints, or send remote push messages via Firebase Cloud Messaging / APNs.
- Because backend push delivery is unimplemented, **no remote push plugin (`@capacitor/push-notifications`) or misleading push-toggle UI has been added**. To add push notifications later: add a `device_tokens` table + register/unregister API routes in FastAPI, wire Firebase Admin SDK (Android/iOS) or APNs, and add `@capacitor/push-notifications`.

---

## 7. Store Release-Readiness Checklist (Play Store & App Store)

Complete every item below before submitting to Google Play Console or App Store Connect:

### Identifiers, Signing & Infrastructure
- [ ] Replace provisional `in.glamgo.app.dev` (`CAP_APP_ID`) with confirmed production Application ID / Bundle ID across `prepare-mobile-config.mjs`, `AndroidManifest.xml`, `android/app/build.gradle`, and Xcode signing target.
- [ ] Generate Android release upload keystore (`keytool`), configure Play App Signing, and build signed release `.aab` (`./gradlew bundleRelease`). Never commit `.jks` or keystore passwords.
- [ ] Install JDK 21 + Android SDK locally (or in CI) and verify full APK/AAB build, emulator, and real-device flows.
- [ ] On macOS: run `cd ios/App && pod install`, configure Apple Developer Team signing & provisioning profile in Xcode, and run real-device iOS tests.
- [ ] Deploy updated `BACKEND_CORS_ORIGINS` (`https://localhost`, `capacitor://localhost`, `http://localhost`) in FastAPI backend (`backend/app/core/config.py`) before shipping native builds against hosted backend.
- [ ] Ensure staging and production backends run on HTTPS with valid TLS certificates (`usesCleartextTraffic="false"` in release builds).

### Compliance, Legal & Store Metadata
- [ ] **Account Deletion (MANDATORY for Apple App Store & Google Play):** Add an in-app self-service "Delete Account" flow backed by a FastAPI endpoint before Apple/Google submission (Guideline 5.1.1(v) & Google Play Account Deletion policy).
- [ ] Publish an accessible public **Privacy Policy** URL (for Play Console, App Store privacy nutrition labels, and location/camera disclosure).
- [ ] Complete **Google Play Data Safety** & **App Store Privacy Details** accurately covering email, phone, name, addresses, foreground location, order history, and Razorpay payment metadata.
- [ ] Prepare Play Store / App Store screenshots, feature graphic, 512×512 icon, and test reviewer credentials (Demo Customer + Partner accounts) if login-gated features are reviewed.
- [ ] Configure crash reporting/observability (e.g., Sentry Capacitor or Firebase Crashlytics — ensuring tokens, addresses, and payment payloads are scrubbed from logs/breadcrumbs).
- [ ] Host verified `.well-known/assetlinks.json` & `.well-known/apple-app-site-association` if enabling verified HTTPS App Links / Universal Links.

---

## 8. Tester APK Distribution (Beta Sharing)

To share an installable signed Android APK with testers before Play Store launch:

1. Ensure [android/keystore.properties](file:///d:/PROJECTS/Glamgo%204/branch-release-54ba3db/android/keystore.properties) (copied from [android/keystore.properties.example](file:///d:/PROJECTS/Glamgo%204/branch-release-54ba3db/android/keystore.properties.example)) points to your local `.jks` keystore (`android/keystore/` and `android/keystore.properties` are gitignored).
2. Build & sync the production web bundle and compile the signed release APK:
   ```powershell
   npm run cap:config
   npm run build
   npx cap sync android
   cd android
   .\gradlew.bat assembleRelease --no-daemon
   ```
   Output: `android/app/build/outputs/apk/release/app-release.apk`.
3. Upload the signed APK to **GitHub Releases** (on your repo's Releases page) or **Firebase App Distribution** and share the download link. Optionally set `VITE_ANDROID_APK_URL` in Vercel env vars so the website's **Get App** modal links testers directly to the APK download.
4. Make sure [backend/app/core/config.py](file:///d:/PROJECTS/Glamgo%204/branch-release-54ba3db/backend/app/core/config.py) (`"https://localhost"`, `"capacitor://localhost"`) is pushed and deployed to Render before testers log in against the hosted backend.
