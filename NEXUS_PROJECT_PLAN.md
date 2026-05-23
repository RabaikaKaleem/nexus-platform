# Nexus Platform — 3-Week Full-Stack Internship Plan

**Deadline:** May 25, 2026 (21 days from May 4, 2026)
**Stack:** Node.js + Express + MongoDB (Mongoose) on backend, existing React frontend on Vercel, backend on Render.
**Repo to extend:** https://github.com/Asakusa-k/Nexus

This plan turns the 8 milestones into a day-by-day schedule. Each day is sized for ~5–7 focused hours. Buffer days exist on weekends for catch-up.

---

## Week 1 — Setup & Core Backend Foundations (May 4 – May 10)

| Day | Date | Goals |
|---|---|---|
| 1 | Mon May 4 | Fork & clone the Nexus repo. Read every page in the deployed app and list the screens that need APIs (login, register, dashboard, meetings, documents, payments). Init backend repo `nexus-backend`. |
| 2 | Tue May 5 | Backend bootstrap: Express, Mongoose, dotenv, CORS, helmet, morgan. MongoDB Atlas cluster created. `/health` endpoint returns 200. |
| 3 | Wed May 6 | User model + register/login routes with bcrypt + JWT. Refresh tokens. Role enum: `investor`, `entrepreneur`, `admin`. |
| 4 | Thu May 7 | Profile model linked to User with extended fields (bio, startup history, investment history, preferences). CRUD endpoints. |
| 5 | Fri May 8 | Wire frontend `LoginPage`, `RegisterPage`, and the dashboard router to backend. Persist JWT in HTTP-only cookie or `localStorage` (document the choice). |
| 6 | Sat May 9 | Role-based dashboard guards on the React side. Investor and Entrepreneur routes diverge. |
| 7 | Sun May 10 | **Buffer / Week 1 docs.** Write `WEEK_1.md`: what shipped, what slipped, screenshots. Push to GitHub. |

**Week 1 deliverables checklist**
- [ ] GitHub repo with backend folder pushed
- [ ] Working JWT auth (register, login, logout, refresh, `/me`)
- [ ] Role-based dashboards
- [ ] Profile read/update from DB
- [ ] `WEEK_1.md` documentation

---

## Week 2 — Collaboration & Document Handling (May 11 – May 17)

| Day | Date | Goals |
|---|---|---|
| 8 | Mon May 11 | Meeting model (host, attendees[], startsAt, endsAt, status, roomId). Endpoints to create/list/accept/reject. |
| 9 | Tue May 12 | Conflict detection: deny overlapping meetings per attendee. Calendar sync on the frontend (FullCalendar or react-big-calendar). |
| 10 | Wed May 13 | WebRTC signaling server with Socket.IO. Rooms keyed by `meetingId`. Events: `join`, `offer`, `answer`, `ice-candidate`, `leave`. |
| 11 | Thu May 14 | Frontend video call page: `getUserMedia`, peer connection, mute/unmute, camera toggle, end-call. Use a public STUN server (`stun:stun.l.google.com:19302`). |
| 12 | Fri May 15 | Document upload API with Multer + AWS S3 (or local disk fallback). Metadata stored: uploader, version, status, mime, size, S3 key. |
| 13 | Sat May 16 | React PDF viewer (`react-pdf`). Signature image upload + association with a document. Doc listing with filters. |
| 14 | Sun May 17 | **Buffer / Week 2 docs.** Write `WEEK_2.md`. Tag release `v0.2`. |

**Week 2 deliverables checklist**
- [ ] Meeting CRUD + conflict detection
- [ ] WebRTC 1:1 calls with toggle audio/video
- [ ] Document upload, preview, e-signature linkage
- [ ] `WEEK_2.md` documentation

---

## Week 3 — Payments, Security & Deployment (May 18 – May 25)

| Day | Date | Goals |
|---|---|---|
| 15 | Mon May 18 | Stripe sandbox setup. Transaction model. Endpoints: `POST /payments/intent`, `POST /payments/confirm`, `GET /payments/history`. |
| 16 | Tue May 19 | Wire frontend payment page. Show transaction history table. Status badges: Pending, Completed, Failed. |
| 17 | Wed May 20 | Security pass: Joi/express-validator on every body. Helmet CSP. Rate limiting on auth routes. Sanitize inputs. |
| 18 | Thu May 21 | 2FA via Nodemailer-sent OTP (or mock). `POST /auth/2fa/request`, `POST /auth/2fa/verify`. OTP stored hashed with TTL. |
| 19 | Fri May 22 | Swagger docs at `/api/docs` using `swagger-jsdoc` + `swagger-ui-express`. Postman collection exported as JSON. |
| 20 | Sat May 23 | Deploy backend to Render (free tier + MongoDB Atlas). Deploy frontend to Vercel pointing at Render URL. Smoke test end-to-end. |
| 21 | Sun May 24 | Demo presentation (slides + 5-minute screen recording walking each module). |
| — | Mon May 25 | **Submit.** Final repo + live URLs + Postman + slides. |

**Week 3 deliverables checklist**
- [ ] Stripe sandbox payments + history
- [ ] Bcrypt + helmet + rate-limit + input sanitation
- [ ] OTP-based 2FA
- [ ] Live URLs on Vercel + Render
- [ ] Swagger / Postman docs
- [ ] Demo presentation

---

## Risk register

| Risk | Mitigation |
|---|---|
| WebRTC TURN server cost in production | Use STUN-only for the demo; document TURN requirement in README. |
| AWS S3 setup friction | Start with local-disk Multer storage and a `STORAGE_DRIVER` env switch. |
| Stripe webhook signature verification | Use Stripe CLI to forward webhooks to localhost in dev. |
| MongoDB Atlas IP allowlist blocking Render | Allow `0.0.0.0/0` for the demo and document a tightening step. |
| Time slippage on video calling | Cut to 1:1 only (no group calls). Group calls explicitly out of scope. |

---

## Out of scope (state this in README)

- Group video calls (>2 participants)
- Real money — payments are sandbox only
- Push notifications
- Mobile-native apps
- TURN server provisioning
