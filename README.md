# Sneha e-Medical Classes – Nursing Notes Hub

This project is cleanly separated into **two main folders** so you can easily find and manage everything:

```text
Sneha_E_Medical_Classes_Website/
├── client/          <-- FRONTEND (Website design, pages, buttons, logo, sample PDFs)
├── api/             <-- BACKEND (Database, Razorpay payment checks, Backblaze B2 PDF links)
├── vercel.json      <-- Tells Vercel how to host both frontend & backend together
├── .env.example     <-- List of secret keys needed in Vercel Environment Variables
└── _old_static_site/<-- Backup of your original single-file HTML website
```

## Quick Guide: Where to Edit Things
- **Want to change text, colors, logo, or page layout?** Look inside **`client/`** (see `client/README.md`).
- **Want to change prices, add notes, or update payment/storage rules?** Look inside **`api/`** (see `api/README.md`).
- **Never share `.env` or secret keys publicly** — store real keys in **Vercel → Settings → Environment Variables**.
