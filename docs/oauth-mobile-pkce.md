# OAuth PKCE Flow (Mobile)

## Scope

Mobile authentication using OAuth 2.0 Authorization Code + PKCE with Google.

## Owner

Mobile app (Expo/React Native) and backend OAuth exchange endpoint.

## Single Source of Truth

This doc is the source of truth for the mobile OAuth PKCE flow and related configuration.

## Overview

The mobile app uses Authorization Code + PKCE. The app obtains an authorization code
from Google and sends the `code` plus `code_verifier` to the backend, which exchanges
the code for Google tokens and issues a backend session token.

## Mobile Flow (Expo)

1) App generates PKCE values via `expo-auth-session`.
2) App opens the system browser for Google login.
3) Google redirects to the app deep link with `code`.
4) App POSTs `{ code, code_verifier, redirect_uri }` to the backend.
5) Backend returns a session token.
6) App stores the session token in SecureStore and sends it as `Authorization: Bearer`.

## Backend Exchange Endpoint

- Method: `POST`
- Path: `/auth/google/mobile`

Request body:
```json
{
  "code": "AUTH_CODE",
  "code_verifier": "PKCE_VERIFIER",
  "redirect_uri": "emailcleaner://auth"
}
```

Response body:
```json
{
  "session_token": "JWT",
  "expires_in": 3600,
  "email": "user@example.com"
}
```

## Required Mobile Config

File: `src/config/env.ts`

- `GOOGLE_MOBILE_CLIENT_ID`
- `AUTH_REDIRECT_SCHEME` (default: `emailcleaner`)
- `AUTH_REDIRECT_PATH` (default: `auth`)

## Required Backend Config

Environment variables:

- `GOOGLE_MOBILE_CLIENT_ID`
- `GOOGLE_MOBILE_CLIENT_SECRET`
- `GOOGLE_MOBILE_REDIRECT_URI` (example: `emailcleaner://auth`)
- `INTERNAL_JWT_SECRET`

Example:

```
GOOGLE_MOBILE_CLIENT_ID=706861124428-pb6njrnrjvk3r1pk3fc07cg5d6i4o46t.apps.googleusercontent.com
GOOGLE_MOBILE_REDIRECT_URI=com.googleusercontent.apps.706861124428-pb6njrnrjvk3r1pk3fc07cg5d6i4o46t:/oauth2redirect
```

## Google OAuth Console

- Register `GOOGLE_MOBILE_REDIRECT_URI` for the mobile OAuth client.
- Use the mobile client ID in the app.

## Storage

- Session token is stored in SecureStore via `src/services/session.ts`.

## Auth Header

All API calls include:

```
Authorization: Bearer <session_token>
```

## Testing

1) Start backend on `http://localhost:3000`.
2) Set `GOOGLE_MOBILE_CLIENT_ID` in `src/config/env.ts`.
3) Run the app and press "Continue with Google".
4) Verify backend receives `/auth/google/mobile` with `code` and `code_verifier`.
5) Confirm API calls succeed with bearer auth.
