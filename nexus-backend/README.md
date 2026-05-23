# Nexus Backend

Node.js + Express + MongoDB backend for the [Nexus](https://github.com/Asakusa-k/Nexus) investor & entrepreneur collaboration platform.

## Modules

- **Auth** — register, login, JWT (access + refresh), 2FA via emailed OTP, role-based access control.
- **Profiles** — extended profile data: bio, startups, investments, preferences. Searchable.
- **Meetings** — scheduling with conflict detection. Per-attendee accept/reject. UUID room id used by signaling.
- **Video calling** — Socket.IO WebRTC signaling server. Authenticated rooms, peer relay (offer / answer / ice / media-state).
- **Documents** — Multer-backed upload with a local ⇄ S3 driver switch. Versioning, sharing, e-signatures.
- **Payments** — Stripe sandbox: PaymentIntent creation, confirmation, internal transfers, Stripe webhook → DB sync.
- **Security** — bcrypt password hashing, Helmet, CORS allowlist, mongo-sanitize, xss-clean, per-route rate limiting.
- **Docs** — OpenAPI 3 served at `/api/docs`. JSON spec at `/api/docs.json`.

## Quick start

```bash
git clone <your-fork>
cd nexus-backend
cp .env.example .env       # fill in MONGO_URI and JWT_SECRET at minimum
npm install
npm run dev
# → http://localhost:5000/health
# → http://localhost:5000/api/docs
```

### Required env vars

| Var | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` / `REFRESH_SECRET` | JWT signing secrets — use 32+ random chars. |
| `CLIENT_URL` | Comma-separated list of allowed frontend origins (CORS). |

### Optional env vars

| Var | Default | Purpose |
|---|---|---|
| `STORAGE_DRIVER` | `local` | `local` for disk, `s3` for AWS S3. |
| `SMTP_*` | — | If unset, OTP emails are logged to the console (mock mailer). |
| `STRIPE_SECRET_KEY` | — | If unset, payment endpoints return 503. |

## Project layout

```
src/
├── server.js            # bootstrap (HTTP + Socket.IO)
├── app.js               # Express app
├── config/
│   ├── db.js            # Mongo connect
│   └── swagger.js       # OpenAPI setup
├── middleware/
│   ├── auth.js          # requireAuth, requireRole
│   ├── errorHandler.js  # central error handler + HttpError
│   └── validate.js      # express-validator runner
├── models/              # User, Profile, Meeting, Document, Transaction, Otp
├── controllers/         # auth, profile, meeting, document, payment
├── routes/              # one file per resource
├── socket/signaling.js  # WebRTC signaling
└── utils/               # jwt, mailer, storage
```

## Auth flow

1. `POST /api/auth/register` → returns `{ user, accessToken }` + sets `refresh_token` cookie.
2. `POST /api/auth/login` → if `twoFactorEnabled`, returns `{ twoFactorRequired: true, userId }`. Otherwise returns the same `{ user, accessToken }` shape.
3. `POST /api/auth/2fa/verify` with `{ userId, code }` → returns `{ user, accessToken }`.
4. `POST /api/auth/refresh` (cookie-based) → returns a new access token.
5. Protected routes accept `Authorization: Bearer <accessToken>` or the cookie.

## WebRTC signaling

Connect from the frontend:

```js
import { io } from 'socket.io-client';

const socket = io(BACKEND_URL, { auth: { token: accessToken } });

socket.emit('join', { meetingId }, ({ ok, peers }) => {
  if (!ok) return;
  // for each existing peer, create a peer connection and send offer
});

socket.on('peer-joined', ({ socketId }) => { /* createOffer */ });
socket.on('offer', async ({ from, sdp }) => { /* setRemote, createAnswer */ });
socket.on('answer', ({ from, sdp }) => { /* setRemote */ });
socket.on('ice', ({ from, candidate }) => { /* addIceCandidate */ });
socket.on('peer-left', ({ socketId }) => { /* close pc */ });
```

A drop-in React hook is provided in `FRONTEND_INTEGRATION.md`.

## Testing

```bash
npm test
```

Smoke tests live in `tests/`. The Postman collection (`postman_collection.json`) exercises every endpoint end-to-end.

## Deploy

See `DEPLOYMENT_GUIDE.md`. tl;dr — push to GitHub, point Render at the repo, paste env vars, set the start command to `node src/server.js`. Frontend deploys to Vercel with `VITE_API_URL` pointing at the Render URL.
