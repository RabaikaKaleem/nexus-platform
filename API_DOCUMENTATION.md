# Nexus API Documentation

Base URL (dev): `http://localhost:5000`
Auth: `Authorization: Bearer <accessToken>` on all routes except auth endpoints and `/api/payments/webhook`.

A live, browsable Swagger UI is mounted at `/api/docs`. The OpenAPI JSON spec is at `/api/docs.json` and can be imported into Postman.

## Auth

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password, fullName, role? }` | Creates User + empty Profile. Returns `{ user, accessToken }`. |
| POST | `/api/auth/login` | `{ email, password }` | If 2FA enabled, returns `{ twoFactorRequired: true, userId }`. |
| POST | `/api/auth/2fa/verify` | `{ userId, code }` | Completes login when 2FA is enabled. |
| POST | `/api/auth/refresh` | — | Reads refresh cookie. Returns `{ accessToken }`. |
| POST | `/api/auth/logout` | — | Clears refresh cookie. |
| GET | `/api/auth/me` | — | Returns the current user. |
| POST | `/api/auth/2fa/toggle` | — | Toggles 2FA on the current user. |

## Profiles

| Method | Path | Body | Notes |
|---|---|---|---|
| GET | `/api/profiles/me` | — | Current user's profile. |
| PUT | `/api/profiles/me` | partial profile | Updates allowed fields. |
| GET | `/api/profiles/by-user/:userId` | — | Public-ish profile of any user. |
| GET | `/api/profiles/search?role=&industry=&q=&page=&limit=` | — | Search profiles. |

## Meetings

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/meetings` | `{ title, startsAt, endsAt, attendees: [userId], description?, agenda?, timezone? }` | Returns 409 with conflicting meetings if any participant is double-booked. |
| GET | `/api/meetings?from=&to=&status=` | — | List meetings the user hosts or attends. |
| GET | `/api/meetings/:id` | — | One meeting (must be participant). |
| POST | `/api/meetings/:id/respond` | `{ decision: "accepted" \| "rejected" }` | Attendee response. |
| POST | `/api/meetings/:id/cancel` | — | Host only. |

## Documents

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/documents` | multipart/form-data `file`, `name?`, `sharedWith?` | Upload (≤ 25 MB). |
| GET | `/api/documents?status=` | — | List own + shared. |
| GET | `/api/documents/:id` | — | One document. |
| POST | `/api/documents/:id/request-signature` | `{ signers: [userId] }` | Marks `pending-signature`. |
| POST | `/api/documents/:id/sign` | `{ signatureUrl }` | `signatureUrl` may be a data URI of the PNG. |
| POST | `/api/documents/:id/archive` | — | Uploader only. |

## Payments

| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/api/payments/intent` | `{ amountCents, currency?, description?, kind? }` | Returns `{ clientSecret, transaction }`. Use Stripe.js on the frontend with `clientSecret`. |
| POST | `/api/payments/confirm` | `{ paymentIntentId }` | Reconciles transaction status. Webhook is the source of truth in production. |
| POST | `/api/payments/transfer` | `{ toUserId, amountCents, description? }` | Internal transfer (no real money). |
| GET | `/api/payments/history?kind=&status=&page=&limit=` | — | Paginated transactions. |
| POST | `/api/payments/webhook` | Stripe payload (raw body) | Set `STRIPE_WEBHOOK_SECRET`. Handles `payment_intent.succeeded` / `.payment_failed`. |

## Errors

All errors share the same shape:

```json
{ "error": "Human-readable message", "details": [/* express-validator output, optional */] }
```

Common status codes: 400 validation, 401 auth missing/invalid, 403 forbidden, 404 not found, 409 conflict (e.g. meeting overlap), 429 rate-limited, 500 server.
