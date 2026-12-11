# BACKEND (`api/`)

Everything inside this folder runs **privately on the server** (students never see this code or your secret keys).

## Important Files Inside `api/`
- `index.js` — Main Express server entry point for Vercel (`/api/*`).
- `config/db.js` — Connects safely to MongoDB Atlas.
- `config/b2.js` — Generates temporary 15-minute private PDF download links from Backblaze B2.
- `config/razorpay.js` — Verifies Razorpay payment & webhook signatures securely.
- `models/Note.js` — Database structure for each nursing note PDF.
- `models/Order.js` — Database structure for student orders (`SNH-2026-XXXX`, max 5 downloads).
- `routes/notes.js` — `GET /api/notes` (lists notes safely without exposing private file keys).
- `routes/orders.js` — `POST /api/orders/create`, `/verify`, `/webhook`, and `/recover`.
- `routes/admin.js` — `POST /api/admin/notes` (password-protected endpoint to add new notes).
- `seed.js` — Adds the 4 starter nursing notes into MongoDB (`npm run seed`).
