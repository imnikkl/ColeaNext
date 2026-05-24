# Admin Panel — lemnecolea

**Status:** approved
**Date:** 2026-05-24
**Stack:** Next.js 16.2.6, React 19.2, Tailwind v4, Prisma 5 (SQLite), iron-session

## Goal

Build a polished, production-grade admin panel for the `lemnecolea` wood-products
shop. Manage products and orders; show a dashboard with real KPIs and charts
derived from the existing Prisma data. Romanian UI, warm-wood premium aesthetic
with dark/light themes.

## Scope

In:
- Single-admin auth via password (env var, bcrypt-hashed) and iron-session cookie
- Dashboard with real KPIs and charts (no mock data)
- Products: list/search/filter/sort, create, edit, delete, image upload
- Orders: list/filter by status, detail page, status transitions, notes

Out:
- Multi-user / RBAC
- External image hosts (uploads land in `/public/uploads`)
- Customer-facing changes — public site at `/` stays untouched

## Architecture

```
src/
  app/
    admin/
      layout.js              # AdminShell (sidebar + topbar), auth-gated
      page.jsx               # Dashboard
      login/page.jsx         # Public login form
      products/
        page.jsx             # List
        new/page.jsx         # Create
        [id]/page.jsx        # Edit
      orders/
        page.jsx             # List
        [id]/page.jsx        # Detail
    api/
      admin/
        products/route.js    # protected by proxy
        products/[id]/route.js
        orders/route.js
        orders/[id]/route.js
        upload/route.js      # multipart image upload
  components/admin/          # AdminShell, DataTable, StatCard, charts, forms
  lib/
    prisma.js                # existing
    auth.js                  # iron-session config, getSession, login/logout
    uploads.js               # filesystem helpers for /public/uploads
proxy.ts                     # Next.js 16: replaces middleware.ts — protects /admin/*
```

### Auth flow

1. `POST` from login form (server action) → `bcrypt.compare(password, ADMIN_PASSWORD_HASH)`.
2. On success, set iron-session cookie `lemnecolea_admin` (HttpOnly, Secure, SameSite=Lax, 7-day maxAge).
3. `proxy.ts` reads cookie on `/admin/*` (except `/admin/login`) and `/api/admin/*`; missing/invalid → redirect to `/admin/login`.
4. Logout: server action clears session, redirects.

Rate-limit on login: simple in-memory map keyed by IP, 5 attempts / 15min.

### Theme

`data-theme="light|dark"` on `<html>`. Toggle stores in localStorage + cookie
so SSR can read preference. Tokens defined in `globals.css` as CSS variables;
Tailwind v4 picks them up via `@theme inline`.

Palette:
- Light: cream bg, oak accents (#B8763E primary, #6B4423 deep walnut)
- Dark: charcoal bg, warm amber accents (#D89254 primary, #A57B4E secondary)

### Dashboard data

All computed in server components from Prisma:
- `totalRevenue` = sum of `totalPrice` for orders not in status "Anulată"
- `newOrders` = count where status = "Nouă"
- `productsInStock` = count `inStock=true`
- `aov` = avg `totalPrice`
- Revenue line: orders grouped by day, last 30 days
- Status donut: orders grouped by status
- Top products bar: top 5 by orderCount

### Charts

`recharts` — works with React 19, lightweight, composable. Charts wrapped in
`'use client'` thin components; data passed as props from server.

### Image upload

Server action receives `FormData`, validates mime (jpeg/png/webp) and size
(<5MB), writes to `/public/uploads/{nanoid}.{ext}`, returns relative URL stored
on `Product.imageUrl`.

## Status taxonomy (Orders)

`Nouă` → `Confirmată` → `În livrare` → `Finalizată`
`Anulată` (terminal, any time)

Each has a distinct badge color.

## Non-goals / explicit YAGNI

- No react-table / tanstack-table (simple custom table covers 2 entities)
- No Zod (form validation done inline; the schema is tiny)
- No NextAuth (overkill for single-admin)
- No S3 (local uploads work for dev + simple deploys)

## Verification

1. `npx prisma generate && npx prisma db push`
2. Seed sample data (`prisma/seed.js`)
3. `npm run dev`, navigate to `/admin/login`
4. Smoke-test: log in, view dashboard, create a product (with image), edit it,
   change an order status, log out, confirm redirect protection works.
