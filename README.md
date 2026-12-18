# PondoBabe store

Online store for **PondoBabe** clip-on ponytails (South Africa), built with **Next.js 16** and **Payload CMS 3** with its ecommerce plugin, on **PostgreSQL**.

## What's in it

- **Catalogue in rand (ZAR):** straight (26/28/32 inch), curly, and the premium Double Drawn Brazilian Bouncy line (14/16 inch, 2 or 3 bundles). Seeded from the client's price lists, with placeholder images and stock.
- **Payments:** PayFast, Yoco, Ozow and PayPal hosted checkouts (`src/payments`). Apple Pay and Google Pay come through PayFast and Yoco. PayPal charges USD because PayPal does not process ZAR. An order is only created once the gateway has confirmed the payment (verified webhook, or server-side capture for PayPal). A **WhatsApp order** button sits on product and checkout pages.
- **Delivery:** flat R100 Paxi delivery (`src/lib/shipping.ts`), added to every order total.
- **Performance dashboard:** `/admin/performance` shows store sales, GA4, Search Console, TikTok, Instagram, Facebook and YouTube side by side for 7, 28 or 90 days, against the previous period. Each source shows "Not connected" until its keys are set (`src/analytics`).
- **SEO and AI search:** per-page titles, descriptions and canonicals; schema.org OnlineStore, WebSite, Product/ProductGroup with ZAR offers, shipping and returns, BreadcrumbList, FAQPage and HowTo; `sitemap.xml`; a `robots.txt` that welcomes AI crawlers; and `/llms.txt`, a plain-text brief for AI assistants.
- **Brand theme:** cream, chocolate and rose gold; Playfair Display, Inter and Great Vibes, self-hosted; dark/light toggle in the header.
- **Speed (Core Web Vitals):** text-first hero for fast LCP, self-hosted fonts, server-rendered pages, no payment SDKs in the browser.

## Run it locally

```bash
cp .env.example .env      # fill in DATABASE_URL and PAYLOAD_SECRET at minimum
npm install
npm run migrate           # creates the database tables
npm run seed              # loads the PondoBabe catalogue (clears products and orders)
npm run dev               # http://localhost:3000, admin at /admin
```

Schema changes: edit collections, then `npm run payload migrate:create <name>`. Auto-push is off so dev and production stay identical.

## Going live checklist

1. Host the app (for example Vercel or a South African VPS) with managed Postgres, and point `pondobabe.co.za` at it.
2. Set the payment keys from `.env.example` and register these URLs:
   - PayFast ITN: `https://pondobabe.co.za/api/payments/payfast/notify`
   - Yoco webhook: `https://pondobabe.co.za/api/payments/yoco/notify`
   - Ozow notify: sent automatically with each payment
3. Connect the dashboard: Google service account (GA4 and Search Console), YouTube OAuth refresh token, TikTok Business access token, Meta access tokens.
4. Replace placeholder product photos and stock levels in the admin.
5. Have the privacy (POPIA), returns and terms pages reviewed; they are placeholders.
6. Add GA4 and Meta/TikTok pixels behind a cookie-consent banner, then submit the sitemap in Search Console.
