# Nexus Platform

Investor & Entrepreneur collaboration platform — full-stack project for the 3-week internship deliverable.

```
Nexus-Project/
├── nexus-backend/         # Node.js + Express + MongoDB API
├── nexus-frontend/        # Vite + React + Tailwind UI
├── NEXUS_PROJECT_PLAN.md  # 3-week day-by-day plan
├── API_DOCUMENTATION.md   # Endpoint reference
├── DEPLOYMENT_GUIDE.md    # Render + Vercel + Atlas
└── FRONTEND_INTEGRATION.md
```

## Run locally (5 minutes)

You need Node 18+ and a MongoDB Atlas cluster (or local Mongo).

### 1. Backend

```bash
cd nexus-backend
cp .env.example .env
# Open .env and set MONGO_URI and JWT_SECRET (any 32+ chars).
npm install
npm run dev
# → http://localhost:5000/health
# → http://localhost:5000/api/docs   (Swagger)
```

### 2. Frontend

In a second terminal:

```bash
cd nexus-frontend
cp .env.example .env
npm install
npm run dev
# → http://localhost:5173
```

The frontend's Vite dev server already proxies `/api` and `/socket.io` to the backend on port 5000, so no extra config is needed in dev.

### 3. Try it out

1. Visit http://localhost:5173, click **Create an account**.
2. Fill in your details, choose **Investor** or **Entrepreneur**, click Create.
3. You're in. Try:
   - **Profile** → fill in headline, bio, industries.
   - **Meetings** → click "New meeting", schedule with yourself.
   - **Documents** → upload a PDF, then sign it.
   - **Payments** → set `VITE_STRIPE_PK` to a Stripe test pk and try a `4242 4242 4242 4242` payment.
   - **Settings** → enable 2FA. Your next sign-in will email you a code (or log it to the backend console if SMTP isn't configured).

## Deploy

See `DEPLOYMENT_GUIDE.md` for Render (backend) + Vercel (frontend) + MongoDB Atlas + Stripe webhook setup.
