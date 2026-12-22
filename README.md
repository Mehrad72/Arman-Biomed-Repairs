# Arman: medical equipment repair request website

A bilingual (Persian/English) site for a medical equipment technician. Customers (patients, clinics, hospitals, labs) pick their equipment, describe the problem, attach photos and send. The technician gets the request instantly on **Telegram** and by **email**. It runs entirely on free tiers, with no database and no server to maintain.

## Stack (all free)
- **Cloudflare Workers + static assets**: hosts the site (pages are served free and unlimited)
- **Worker**: `worker/index.ts` + `worker/request.ts` handle the form (100k requests/day free)
- **Cloudflare Turnstile**: spam protection
- **Telegram Bot API**: instant message and photos
- **Resend**: email with photos attached (3,000/month free)

## Customize
- Business name and all text: `src/i18n/strings.ts`
- Equipment categories, suggestions and requester types: `src/data/categories.ts`
- Service area (Toronto + GTA municipalities): `src/data/serviceArea.ts`
- About me / services / stats (placeholders, marked `PLACEHOLDER`): `src/i18n/strings.ts`
- Colors: top of `src/styles/global.css`
- Phone shown on the site: the `PUBLIC_TECH_PHONE` build variable

## Local development
```bash
npm install
npm run dev                 # http://localhost:4321/fa/ (UI only)

# To test the form backend:
cp .dev.vars.example .dev.vars   # fill in real keys
npm run build && npm run preview # http://localhost:8787
```

## One-time setup

### 1. Telegram bot
1. In Telegram, message **@BotFather** → `/newbot` → copy the **token**.
2. Send any message to your new bot.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `"chat":{"id": ...}`. That is your **chat ID**.

### 2. Resend (email)
1. Sign up at resend.com **with the email address that should receive requests**.
2. Create an API key.
3. Without your own domain, emails come from `onboarding@resend.dev` and can only go to your own account email, which is all this site needs. If you later add a domain, set `EMAIL_FROM`, e.g. `Repairs <requests@yourdomain.com>`.

### 2b. Keep requests out of the main inbox
Every request email has the **same sender** (`onboarding@resend.dev`) and a subject starting with **`[Repair Request] R-…`**, so one filter files them all.

**Gmail:** Search bar → *Show search options* → From: `onboarding@resend.dev` → *Create filter* → tick **Skip the Inbox**, **Apply the label** → new label `Repair Requests`. Optionally also tick **Never send it to Spam** (recommended, since the shared sender is sometimes flagged).
**Outlook:** Settings → Mail → Rules → Add rule → *From* `onboarding@resend.dev` → *Move to* folder `Repair Requests`.

Requests then collect in their own label/folder, with a badge count of unread ones, and never clutter the main inbox. To find a request later, search its reference number (e.g. `R-261124-K7QX`).

**Telegram:** to keep requests separate from personal chats, create a group (e.g. "Repair Requests"), add the bot, send a message in the group, and use the group's chat ID (a negative number from `getUpdates`) as `TELEGRAM_CHAT_ID`. Each message ends with `#درخواست_تعمیر #R_…` hashtags, so tapping a hashtag lists all requests.

### 3. Turnstile
Cloudflare dashboard → **Turnstile** → Add widget → copy the **Site key** and **Secret key**. Add your `*.pages.dev` domain (and any custom domain) to the widget's hostnames.

### 4. Deploy to Cloudflare (Workers)
1. Push this folder to a GitHub repository.
2. Cloudflare dashboard → **Workers & Pages** → Create → Import a repository → pick the repository.
3. Build settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Root directory: leave **empty** (`/`), the repository root. Not `/dist`.
   - The Worker's name must match `"name"` in `wrangler.jsonc` (`arman-biomed-repairs`).
4. Variables go in **two different places**:

**Settings → Build → Build variables** (baked into the pages at build time):

| Name | Value |
|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key |
| `PUBLIC_SITE_URL` | your live address, e.g. `https://arman-biomed-repairs.<you>.workers.dev` |
| `PUBLIC_TECH_PHONE` | e.g. `+14165550123` (optional) |

**Settings → Variables and Secrets** (read by the form backend at runtime; choose type **Secret**):

| Name | Value |
|---|---|
| `TURNSTILE_SECRET` | Turnstile secret key |
| `TELEGRAM_BOT_TOKEN` | bot token |
| `TELEGRAM_CHAT_ID` | chat ID |
| `RESEND_API_KEY` | Resend key |
| `TECH_EMAIL` | your email |

5. Retry the build (Deployments → Retry build) and send a test request from the live site.

Either channel is optional: if only Telegram or only email is configured, the site uses that one. A request succeeds if at least one channel delivers.

## Notes
- Photos are resized in the browser (1600px max, JPEG) before upload. There are at most 5, and they are never stored on the server.
- The site opens in English at `/`; Persian is at `/fa/` (language switch in the header).

## Free SEO checklist (do after going live)
The site already has: page titles/descriptions mentioning Toronto & the GTA, Google "local business" structured data listing every GTA municipality served, a sitemap, robots.txt, and English/Persian alternate links.

1. **Google Business Profile** (business.google.com) is the biggest free lever for a local service. Choose "service-area business" (it hides the home address), category *Medical equipment repair service* or similar, add the GTA cities, phone, website link and photos of real repair work. Ask happy clinic/hospital clients for Google reviews.
2. **Google Search Console** (search.google.com/search-console): add the site, verify it, submit `https://<your-site>/sitemap.xml`.
3. **Bing Webmaster Tools**: import from Search Console with one click.
4. **Free listings**: Apple Business Connect, Yelp, Yellow Pages Canada (yp.ca), and LinkedIn for B2B (clinic managers and biomedical departments).
5. A **custom domain** (about $15/yr for a `.ca`) looks more trustworthy than `*.pages.dev`. Update `PUBLIC_SITE_URL` when you add one.
