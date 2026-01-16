# PROJECT_STATE.md — Mobile (Expo)

Last updated: 2026-01-12 — Commit: pending

---

# 1. Technical Header (Snapshot Metadata)

PROJECT_NAME: Email Cleaner & Smart Notifications — Mobile (Expo)
REPO_PATH: /Users/gil/Documents/email-cleaner/email-cleaner-mobile
BRANCH: main
COMMIT: pending

SNAPSHOT_DATE: 2026-01-12
WORKING_TREE_STATUS: Dirty (modified files present)

RUNTIME: Expo (React Native)
AUTH_FLOW: OAuth 2.0 Authorization Code + PKCE
TEST_STATUS: Not run

---

# 2. Executive Summary

- Mobile app uses Expo + React Navigation with Login and Dashboard screens.
- OAuth uses PKCE via `expo-auth-session` and deep links (`emailcleaner://auth`).
- Backend exchange endpoint: `/auth/google/mobile` returns a session JWT.
- Session token is stored in SecureStore and sent as `Authorization: Bearer`.
- API requests use `/api/v1/suggestions`, `/api/v1/notifications/summary`, `/api/v1/notifications/confirm`.

---

# 3. Component-by-Component Technical State

## 3.1 Application Structure

- Entry: `App.tsx`
- Screens:
  - `src/screens/LoginScreen.tsx`
  - `src/screens/DashboardScreen.tsx`
- Components:
  - `src/components/PrimaryButton.tsx`
- Services:
  - `src/services/api.ts`
  - `src/services/session.ts`
- Config:
  - `src/config/env.ts`

## 3.2 OAuth (Mobile PKCE)

- Library: `expo-auth-session`
- Redirect URI: `emailcleaner://auth`
- Exchange endpoint: `/auth/google/mobile`
- Storage: SecureStore (`session_token`)

## 3.3 API Client

- Base URL: `API_BASE_URL` in `src/config/env.ts`
- Auth: `Authorization: Bearer <session_token>`
- Timeouts: 10 seconds

---

# 4. User Story Status (Evidence-Driven)

### HU-M01 — Mobile OAuth login

**Status:** IN_PROGRESS

**Evidence:**
- `src/screens/LoginScreen.tsx`
- `src/services/api.ts`
- `src/services/session.ts`

**Open items:**
- Confirm Google OAuth mobile client credentials.
- Validate deep link redirect in production build.

**Technical risks:**
- Missing `GOOGLE_MOBILE_CLIENT_ID` and backend env config.

### HU-M02 — Mobile dashboard

**Status:** IN_PROGRESS

**Evidence:**
- `src/screens/DashboardScreen.tsx`

**Open items:**
- UX iteration and empty-state handling for summary/suggestions.

**Technical risks:**
- Summary and suggestions endpoints require backend auth to be fully verified.

---

# 5. Current Technical Risks

- Backend `/auth/google/mobile` requires environment setup for mobile OAuth client.
- Deep linking requires proper OAuth redirect configuration in Google Cloud.

---

# 6. Next Immediate Action

➡️ Configure Google OAuth mobile credentials and validate end-to-end login flow.

---

# Version log

- 2026-01-12 — Initial mobile scaffolding and PKCE flow added (commit: pending)
