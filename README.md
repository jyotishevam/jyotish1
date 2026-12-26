# Paravidya Soch Sansthan

Use Node 22+, npm ci and npm run build. Serve dist at the root. The default project in supabase-public.json contains only public client settings. Google sign-in stays disabled unless the project advertises Google as enabled. Preview submissions do not save data.

## Production checklist

1. This is a public source repository. Keep private credentials, hosting metadata and all customer data outside the repository. Do not commit .env files. The production Vercel project is jyotishparamvidya.
2. The Mumbai Supabase project already has schema.sql and profiles.sql applied. For a new project only, run schema.sql followed by profiles.sql once in the SQL editor. Restrict dashboard access to the practice. Enable Google in Authentication > Providers. In Google Cloud create a web OAuth client, register the Supabase callback shown in the provider screen and configure the client ID and secret only in Supabase. Set the production site URL and exact allowed return URL including the final slash. See https://supabase.com/docs/guides/auth/social-login/auth-google
3. To use another Supabase project override SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (sb_publishable_ prefix) in the build. Never put client secrets, database passwords or service role keys into the build. Redeploy.
4. Test with two Google accounts using fictional information. Check each can read and delete only their own requests. Check logged-out access is denied. Review prices, spelling, refund and privacy terms before launch. UPI reconciliation is manual. There is no automatic bank webhook or notification provider.
5. Open Admin panel in the footer with the verified practice account. Topic values 0–5 correspond to site order, services 0–2 to written, phone, PDF. Match the exact bank credit and UTR before approving. Reject unmatched references for correction. Send or update written answers in the inbox. Restrict retention to the agreed period and remove expired records.

## Celestial scenes and profiles

Run `node test/chart.mjs` after `npm ci`. The browser uses Astronomy Engine, Luxon, city-timezones and a linear approximation of the Lahiri offset for seven classical planets. Whole-sign houses use the local eastern horizon. The chart uses a reference city, rejects ambiguous clock changes, and is for general exploration. Daily reflections rotate locally. The Moon uses the current geocentric phase angle.

New customer registration uses the customer-registration Supabase function. The reserved admin address uses email confirmation. Self-declared addresses are flagged on requests and excluded from admin permissions. Verify delivery details before emailing reports. Apply customer_registration.sql after checkout.sql before deploying the function. Retain Supabase password login and abuse controls. Saved birth profiles are optional and managed independently under Account. Never include personal data in analytics, logs, version control or client environment settings. The consultation and birth profile tables require authenticated ownership. The source wheel remains in web/surya.png. The hero uses a lighter WebP copy. React Three Fiber loads for WebGL2 clients, GSAP handles scrolling and SVG handles the dial and chart. Localized text uses English and Hindi.

## Payments

Apply checkout.sql once after schema.sql on new databases. The production migration is already applied. Provision a single row in practice_private.settings through the database administrator separately. Do not commit that configuration. The owner must verify the matching email. Existing requests keep their previous arrangements. New requests require payment verification and the server releases the contact only for phone and PDF bookings. Customers see updates in My requests. Approved UTRs and amounts are retained independently of deleted requests to prevent duplicate credit. Deletion does not reverse a payment.
