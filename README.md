# JRajCab

Production-ready cab booking website built with Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL, Prisma, Razorpay, and Resend.

## Features

- Public marketing pages and responsive homepage
- Cab search with filters and vehicle selection
- Server-side pricing and booking creation
- Razorpay checkout, verification, and webhooks
- Resend email confirmations
- Contact form with admin/customer emails
- WhatsApp booking deep links and Call Now (`tel:`)
- SEO metadata, sitemap, and robots

## Installation

```bash
npm install
```

## Environment variables

Copy `.env.example` to `.env` and fill in real values locally (never commit secrets):

```bash
cp .env.example .env
```

### Required for production

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Canonical site URL (e.g. `https://yourdomain.com`) |
| `NEXT_PUBLIC_SITE_NAME` | Brand/site name |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Signs admin session cookies (**server only**, min 32 chars). Generate with `openssl rand -base64 48` |
| `RAZORPAY_KEY_ID` | Razorpay key id (server) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret (**server only**) |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key id for Checkout (public) |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook secret (**server only**) |
| `NEXT_PUBLIC_CURRENCY` | Usually `INR` |
| `RESEND_API_KEY` | Resend API key (**server only**) |
| `EMAIL_FROM` | From address verified in Resend |
| `ADMIN_EMAIL` | Admin notification inbox |
| `EMAIL_REPLY_TO` | Reply-to address |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Call Now number |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp number |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Public business email |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Public business address |

### Optional

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Reserved for maps integrations |
| `CRON_SECRET` | Protects `/api/cron/health` |

**Never expose:** `DATABASE_URL`, `AUTH_SECRET`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `CRON_SECRET`.

## Database setup

1. Create a PostgreSQL database (Supabase works well).
2. Set `DATABASE_URL` in `.env`.

**Supabase / IPv4 note:** the Direct connection host (`db.<project>.supabase.co:5432`) is IPv6-only. On most home/office networks that causes:

`Can't reach database server at db.…supabase.co:5432`

Fix: in the Supabase dashboard open **Connect**, copy the **Session pooler** URI (host like `aws-0-<region>.pooler.supabase.com`, port `5432`, user `postgres.<project-ref>`), and put that in `DATABASE_URL`. Also restore the project if it was paused on the free plan.

3. Run migrations and seed:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Useful commands:

```bash
npm run prisma:studio
```

## Admin panel

The admin panel lives in the same Next.js app and domain as the public site:

| Route | Purpose |
| --- | --- |
| `/admin/login` | Admin sign in |
| `/admin/dashboard` | Overview (stats, recent bookings, quick actions) |
| `/admin/*` | Reserved module routes (bookings, customers, vehicles, …) — placeholders until built |

Everything under `/admin` except `/admin/login` and `/admin/forgot-password` requires a signed-in admin.

1. Set `AUTH_SECRET` and `DATABASE_URL` in `.env`, then apply migrations (`npm run prisma:migrate`).
2. Create the first admin (the password is prompted for and never stored in plain text):

```bash
npm run admin:create -- --name "Your Name" --email you@example.com --role ADMIN
```

Roles are `ADMIN`, `MANAGER` and `STAFF`; the permission matrix lives in `src/lib/permissions.ts`.
To reset a password: `npm run admin:create -- --email you@example.com --reset-password` (this also signs the admin out everywhere).

Security notes: sessions are stored server-side (`AdminSession`) and referenced by a signed, HTTP-only, `SameSite=Lax` cookie (`Secure` in production), so logout and deactivation take effect immediately. Login throttling is in-memory per server instance; add an edge/WAF rate limit for stronger protection.

## Vehicle images (admin uploads)

Vehicle photos are stored in **Supabase Storage** (same project as your Postgres database) and shown automatically on the homepage fleet grid, services pages, and `/cabs`.

1. In the Supabase dashboard open **Project Settings → API**.
2. Copy the **Project URL** into `NEXT_PUBLIC_SUPABASE_URL`.
3. Copy the **service_role** key into `SUPABASE_SERVICE_ROLE_KEY` (server only — never expose it in the browser).
4. Apply the latest migrations (`npx prisma migrate deploy`).
5. In Admin → Vehicles, upload a photo when creating or editing a vehicle.

The app creates a public bucket named `vehicle-images` on first upload if it does not exist.

## Razorpay setup

1. Create a Razorpay account and generate API keys.
2. Set:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
3. Amounts are calculated on the server from database vehicle/route pricing.
4. Bookings are confirmed only after server-side payment verification.

### Razorpay webhook

1. In Razorpay Dashboard → Webhooks, add:

```text
https://YOUR_DOMAIN/api/payment/webhook
```

2. Subscribe to:
   - `payment.captured`
   - `payment.failed`
   - `refund.created`
3. Copy the webhook secret into `RAZORPAY_WEBHOOK_SECRET`.

## Resend setup

1. Create a Resend account and API key.
2. Verify your sending domain/from address.
3. Set:
   - `RESEND_API_KEY`
   - `EMAIL_FROM`
   - `ADMIN_EMAIL`
   - `EMAIL_REPLY_TO`

After successful payment, the app sends:

- Customer booking confirmation
- Admin new booking notification

If email fails, the booking remains confirmed and the failure is logged.

## Local development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm run start
```

## Vercel deployment

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Add all environment variables from `.env.example`.
4. Ensure `NEXT_PUBLIC_APP_URL` is your production URL.
5. Deploy.

Notes:

- No custom Express server is used.
- APIs are Next.js Route Handlers under `/api/*`.
- `postinstall` runs `prisma generate` for Vercel builds.
- After first deploy, run migrations against your production database:

```bash
npx prisma migrate deploy
npx prisma db seed
```

## Main routes

- `/` homepage
- `/cabs` cab search results
- `/booking/success` payment success
- `/booking/failed` payment failed + retry
- `/api/bookings/create`
- `/api/payment/create-order`
- `/api/payment/verify`
- `/api/payment/webhook`
- `/api/contact`

## Security notes

- All booking/payment/contact payloads are validated with Zod.
- Browser-sent prices are ignored; fares are recalculated server-side.
- Duplicate pending bookings are deduplicated within a short window.
- Payment verification is idempotent.
- API errors return safe public messages only.

## License

Private project — all rights reserved.
# cabs
