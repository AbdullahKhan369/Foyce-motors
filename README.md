# Foyce Motors website

Used-car dealer website with 0% finance. Next.js 14 (App Router), TypeScript, Tailwind and Supabase.

## What is in it
- **Public site**: `/` home, `/cars` search and filters, `/cars/[id]` car page, `/finance` calculator, `/about`, `/contact`.
- **Staff portal** `/lister`: staff sign in, add and manage their own cars.
- **Admin panel** `/admin`: cars, staff, admins, enquiries, finance settings, website text, makes and models.
- **Prices are in pounds only.** Mileage is in miles. Light and dark theme toggle. Mobile first.

## Finance (from the poster)
0% interest over 12 monthly payments.
`deposit = round(price x deposit%)`, `balance = price - deposit`, `monthly = balance / 12`.
Example: 6,495 at 30% gives 1,949 deposit, 4,546 balance, 378.83 a month.
- The formula lives in `lib/finance.ts` and in generated columns on the `cars` table (`supabase/schema.sql`), so listings can sort and filter by monthly payment. `npm test` checks the poster numbers.
- Each car has its own **deposit %** and a **finance on/off** switch. Only admins can change them (enforced by a database trigger). Staff-created cars start with the default deposit set in Admin > Finance.
- Visitors can switch the whole site between **Cash price** and **Per month**.

## Run it
1. Follow `SUPABASE_SETUP.md`.
2. `cp .env.example .env.local` and fill in the keys.
3. `npm install` then `npm run dev`.
4. Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Where things are
- `lib/finance.ts`, `lib/money.ts`, `lib/cars-query.ts`, `lib/filter-url.ts`: finance maths, money formatting, car search and URL filters.
- `components/home`, `components/cars`, `components/layout`: public UI. `components/brand/logo-paths.ts` is the traced logo (vector).
- `components/car-form`, `components/admin`, `components/lister`: portals.
- `lib/site-content-defaults.ts`: default website text (editable in Admin > Website Text).
- `public/brand`: logo variants (SVG and PNG) and favicons. `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`.
- `supabase/demo-cars.sql`, `public/demo`: optional sample cars with illustrated photos.

## Changing the theme
Colours are CSS variables in `app/globals.css` (light and dark). Brand navy `#010066`, red `#D4121E`. Fonts: Saira (headings) and Figtree (text), set in `app/layout.tsx`.

## Notes
- The default phone numbers (sales 07900 019960, WhatsApp 07947 711919) come from the poster. Address, hours and email are empty until set in Admin > Website Text.
- Finance wording ("no credit checks", "0% interest") is editable in Admin > Website Text. The client should confirm the final wording with their compliance adviser.
