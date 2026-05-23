# Nexus Deployment Guide

This deploys the **frontend on Vercel** and the **backend on Render**, with **MongoDB Atlas** as the database. The whole thing runs on free tiers for the demo.

## 1. MongoDB Atlas (10 minutes)

1. Sign up at https://cloud.mongodb.com.
2. Create a free M0 cluster, region close to your Render region (e.g. Oregon).
3. Network Access → "Allow access from anywhere" (`0.0.0.0/0`) — for the demo only. Tighten before production.
4. Database Access → create a user `nexus_app` with a strong password.
5. Connect → Drivers → copy the connection string. Replace `<password>` and `<dbname>` (use `nexus`).

Save it as `MONGO_URI`.

## 2. Backend on Render

1. Push `nexus-backend/` to a GitHub repo (can be the same repo as frontend with a sub-path).
2. https://dashboard.render.com → **New** → **Web Service** → connect your repo.
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `node src/server.js`
   - **Region:** match Atlas region.
4. Environment → paste:

   ```
   NODE_ENV=production
   PORT=10000
   MONGO_URI=<atlas string>
   JWT_SECRET=<32+ random chars>
   REFRESH_SECRET=<32+ random chars>
   CLIENT_URL=https://nexus-iota-five.vercel.app
   STORAGE_DRIVER=local        # or s3 with the AWS_* vars
   STRIPE_SECRET_KEY=sk_test_xxx
   STRIPE_WEBHOOK_SECRET=whsec_xxx
   ```

5. Deploy. The first deploy takes ~3 minutes. Note the URL (e.g. `https://nexus-backend.onrender.com`).
6. Smoke test: open `https://nexus-backend.onrender.com/health` — should return `{"status":"ok",...}`.
7. Open `https://nexus-backend.onrender.com/api/docs` for Swagger.

> **Note**: Render free tier sleeps after 15 minutes of inactivity. The first request after sleep takes ~30 seconds. Either pay $7/mo for the always-on instance or set up an UptimeRobot ping every 10 minutes.

## 3. Frontend on Vercel

The Nexus repo is already deployed at `nexus-iota-five.vercel.app`. To repoint it at the new backend:

1. Vercel project → **Settings** → **Environment Variables** → add:

   ```
   VITE_API_URL=https://nexus-backend.onrender.com
   VITE_SOCKET_URL=https://nexus-backend.onrender.com
   ```

2. **Deployments** → Redeploy.

If the Nexus frontend doesn't read those env vars yet, see `FRONTEND_INTEGRATION.md` for the wiring.

## 4. Stripe webhooks (optional but recommended)

In production, payment status should come from Stripe webhooks, not the client.

1. Stripe dashboard → **Developers** → **Webhooks** → **Add endpoint**.
2. Endpoint URL: `https://nexus-backend.onrender.com/api/payments/webhook`.
3. Events: `payment_intent.succeeded`, `payment_intent.payment_failed`.
4. Copy the signing secret into `STRIPE_WEBHOOK_SECRET` on Render.

For local dev:

```bash
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:5000/api/payments/webhook
# Use the printed whsec_... in your local .env
```

## 5. AWS S3 (optional — only if `STORAGE_DRIVER=s3`)

1. S3 console → create a private bucket `nexus-documents-<yourname>`.
2. IAM → create a user `nexus-app` with programmatic access and an inline policy granting `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on `arn:aws:s3:::nexus-documents-<yourname>/*`.
3. Add `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET` env vars on Render.

## 6. Post-deploy checklist

- [ ] `GET /health` returns 200 from the public URL.
- [ ] `POST /api/auth/register` works and creates a Mongo document.
- [ ] Login from the Vercel frontend, see `Authorization` header reach Render in the Render logs.
- [ ] Open the document upload form and successfully upload a small PDF.
- [ ] Schedule a meeting → second user joins the WebRTC room → audio + video flow.
- [ ] Stripe test card `4242 4242 4242 4242` completes a payment and the webhook flips status to `completed`.
- [ ] Swagger UI loads at `/api/docs`.

## 7. Rollback

Render keeps the last 5 builds. Click "Manual Deploy → Previous Build" to revert in 30 seconds.
