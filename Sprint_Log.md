# Sprint_Log.md — Mobile (Expo)

Sprint: 2026-01
Scope: Mobile OAuth PKCE flow + initial UI
Backend dependency: email-cleaner-fastify

---

### 2026-01-12 — Mobile app scaffolded
- Expo app created with TypeScript template.
- Added navigation (React Navigation).
- Created Login and Dashboard screens.
- Added API client with bearer auth support.

### 2026-01-12 — OAuth PKCE flow implemented
- Mobile uses `expo-auth-session` with PKCE.
- Code exchange implemented via `/auth/google/mobile`.
- Session token stored in SecureStore.

### 2026-01-12 — Mobile docs added
- Added `docs/oauth-mobile-pkce.md`.
- Added `docs/index.md`.
- Added `README.md` for mobile repo.
