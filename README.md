# Sneha e-Medical Classes – Nursing Notes Hub

Full-stack digital PDF notes storefront built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, **MongoDB Atlas (Mongoose)**, **Backblaze B2 (S3-compatible private storage)**, and **Razorpay**, configured for zero-cost deployment on **Vercel**.

## Project Structure
- `client/` — React + Vite + Tailwind CSS storefront, Guest Order Recovery (`/recover`), and Razorpay KYC compliance pages (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/refund-policy`)
- `api/` — Express backend exposed as a Vercel Serverless Function (`api/index.js`) with Mongoose models (`Note`, `Order`), Razorpay order/HMAC verification & webhook handlers, Backblaze B2 15-minute presigned URL generator, admin note upload endpoint (`POST /api/admin/notes`), and `api/seed.js`
- `vercel.json` — Routes `/api/*` to `/api/index.js` and SPA routes to `client/dist/index.html`
- `.env.example` — Template for required environment variables

## Local Setup
1. Copy `.env.example` to `.env` in the project root and fill in your MongoDB Atlas, Razorpay, Backblaze B2, and `ADMIN_SECRET_KEY` values.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Seed the 4 sample nursing notes into MongoDB:
   ```bash
   npm run seed
   ```
4. Run the Express API and Vite frontend in two terminals:
   ```bash
   npm run dev:api
   npm run dev:client
   ```
   Open `http://localhost:5173`.

## Deploying to Vercel
1. Push this repository to GitHub.
2. Import the repository in **Vercel** (keep Framework Preset as **Other** or let `vercel.json` configure the build).
3. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables**.
4. Deploy!
