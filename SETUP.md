# Nyasa202: setting up the secure store

This folder is the whole store: the shop people see (`public/`), the server behind it (`src/`), and the team dashboard (`public/team/`). Cloudflare runs all of it on the worker you already have, **solitary-firefly-5168**, at www.creativeincmw.com.

Do the steps in order. Each one says where to click. Nothing here costs money on Cloudflare's free plan.

---

## 1. Put the code on GitHub (private)

**Keep this repository private.** It contains the team-only supplier links.

Pick one:

- **Easiest:** in claude.ai, go to **Settings → Connectors → GitHub** and connect your account. Then tell Claude "push the repo". Claude creates the private repo and pushes it.
- **By hand:** on github.com click **New repository** → name `nyasa202` → **Private** → Create. Then use **GitHub Desktop** (File → Add local repository → this folder → Publish), or on the repo page click **uploading an existing file** and drag in everything inside this folder (including the hidden `.gitignore`).

## 2. Create the database

1. Cloudflare dashboard → **Storage & databases → D1 SQL database → Create database**.
2. Name: `nyasa202`. Location: Automatic. **Create**.
3. Copy the **Database ID** shown on the next page.
4. Open `wrangler.jsonc` on GitHub (click the file, then the pencil icon), replace `PASTE-YOUR-D1-DATABASE-ID-HERE` with the ID, and **Commit changes**. Or send the ID to Claude.

The tables create themselves the first time the server runs.

## 3. Connect GitHub to your worker

1. Cloudflare → **Workers & Pages → solitary-firefly-5168 → Settings → Build**.
2. **Connect** next to Git repository → pick GitHub → your `nyasa202` repo → branch `main`.
3. Build command: leave empty. Deploy command: `npx wrangler deploy`. **Save**.

From now on, every change pushed to GitHub goes live by itself in about a minute. Your custom domains stay as they are.

## 4. Add the settings and secrets

Cloudflare → **solitary-firefly-5168 → Settings → Variables and Secrets → Add**. Use type **Secret** for anything marked secret, **Text** for the rest.

| Name | Type | Where to get it |
|---|---|---|
| `SESSION_SECRET` | Secret | Any long random text, 40+ characters (use a password generator). Never share it. |
| `TEAM_EMAILS` | Text | Emails allowed into the team dashboard, separated by commas. Start with `creative202mw@gmail.com`. |
| `PAYTR_MERCHANT_ID` | Text | PayTR merchant panel → **Bilgi** (Information) → API integration details. |
| `PAYTR_MERCHANT_KEY` | Secret | Same page. |
| `PAYTR_MERCHANT_SALT` | Secret | Same page. |
| `RESEND_API_KEY` | Secret | See 4a. |
| `TURNSTILE_SITE_KEY` | Text | See 4b. |
| `TURNSTILE_SECRET` | Secret | See 4b. |
| `GOOGLE_CLIENT_ID` | Text | See 4c. |
| `TELEGRAM_BOT_TOKEN` | Secret | See 4d. |
| `TELEGRAM_CHAT_ID` | Text | See 4d. |
| `ACCESS_TEAM_DOMAIN` | Text | See step 5. |
| `ACCESS_AUD` | Text | See step 5. |

`SITE_URL`, `MAIL_FROM` and `PAYTR_FX` are already set in `wrangler.jsonc`. Set `PAYTR_FX` to `1` only once PayTR confirms your account can charge in USD, GBP and EUR; until then customers are charged the same amount in lira.

If PayTR ever asks for a notification (callback) URL, use `https://www.creativeincmw.com/api/paytr/callback`. Payment links send it automatically.

### 4a. Email (Resend)
1. Sign up at resend.com → **Domains → Add domain** → `creativeincmw.com`.
2. Resend shows DNS records. Add each one in Cloudflare → **creativeincmw.com → DNS → Records** (or use Resend's "Sign in to Cloudflare" button). Wait until Resend says **Verified**.
3. Resend → **API Keys → Create** → copy it into `RESEND_API_KEY`.

### 4b. Bot check (Turnstile)
Cloudflare → **Turnstile → Add widget** → name `Nyasa202` → hostnames `www.creativeincmw.com` and `creativeincmw.com` → mode **Managed** → Create. Copy the **Site key** and **Secret key**.

### 4c. Google sign-in
1. console.cloud.google.com → create a project `Nyasa202`.
2. **APIs & Services → OAuth consent screen** → External → app name Nyasa202, your support email, privacy policy `https://www.creativeincmw.com/gizlilik-politikasi.html` → Publish.
3. **Credentials → Create credentials → OAuth client ID** → Web application → **Authorized JavaScript origins**: `https://www.creativeincmw.com` and `https://creativeincmw.com`. No redirect URI needed.
4. Copy the **Client ID** (ends in `.apps.googleusercontent.com`). There is no secret to store.

### 4d. Team alerts (Telegram)
1. In Telegram, message **@BotFather** → `/newbot` → follow the steps → copy the token.
2. Make a group for the team, add your bot, send any message in the group.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and copy the `chat` → `id` number (group ids start with `-`).

## 5. Lock the team area (Cloudflare Access)

The dashboard at `/team` and its API only open for people you list, signed in with a one-time code sent to their email.

1. Cloudflare → **Zero Trust** (free for up to 50 people). Choose a team name, for example `nyasa202`. Your team domain is then `nyasa202.cloudflareaccess.com` → put that in `ACCESS_TEAM_DOMAIN`.
2. **Settings → Authentication** → make sure **One-time PIN** is on.
3. **Access → Applications → Add an application → Self-hosted**.
   - Name: `Nyasa202 team`. Session: 24 hours.
   - Public hostnames, add four: `www.creativeincmw.com` path `team`, `www.creativeincmw.com` path `api/team`, `creativeincmw.com` path `team`, `creativeincmw.com` path `api/team`.
   - Policy: **Allow** → Include → **Emails** → your email (and any staff).
4. Save, open the application again and copy **Application Audience (AUD) Tag** → put it in `ACCESS_AUD`.

The server checks the Access login again itself and also checks `TEAM_EMAILS`, so both lists must include a person.

## 6. Harden the domain (5 minutes)

All in Cloudflare → **creativeincmw.com**:

- **SSL/TLS → Overview:** Full (strict).
- **SSL/TLS → Edge Certificates:** Always Use HTTPS **on**; Minimum TLS Version **1.2**; TLS 1.3 **on**; Automatic HTTPS Rewrites **on**; HSTS **enable** (max-age 12 months; leave preload off).
- **DNS → Settings:** **Enable DNSSEC.** If the domain is registered somewhere other than Cloudflare, copy the DS record it shows into your registrar.
- **Rules → Redirect Rules → Create from template "Redirect from root to WWW".** One address means one sign-in and one set of cookies.
- **Security → WAF → Rate limiting rules → Create** (free plan allows one): when *URI Path starts with* `/api/auth` → 10 requests per 10 seconds per IP → **Block** for 10 seconds.
- **DNS → Records → Add TXT** `_dmarc` with `v=DMARC1; p=none; rua=mailto:creative202mw@gmail.com`. After a week of clean reports, change `p=none` to `p=quarantine`.
- **Leave Bot Fight Mode off.** On the free plan it can't skip the PayTR callback and would block payment confirmations. Turnstile and the rate limits protect sign-in instead.

The site already sends strict security headers (Content-Security-Policy, HSTS, no framing, no sniffing) from `public/_headers`, and the API adds its own.

## 7. Check it works

1. Open `https://www.creativeincmw.com/api/config`. You should see `"payments":true` and your Google client ID.
2. Open `https://www.creativeincmw.com/team` → enter your email → type the PIN → the **Today** page shows a **Setup** list. Everything should be green except "Charge in GBP/EUR/USD" (optional).
3. Press **Send a test alert**. It should arrive in your Telegram group.
4. On the shop, sign in with your email, add something small, check out, and pay with the PayTR link. The order appears in **Team → Orders** as *Paid · to buy*, and Telegram pings you.

## Day to day

- **Orders:** Team → Orders. Tap one for items, supplier links, the customer's WhatsApp, payment links, and a big button for the next step. Customers get an email at each step.
- **Buying:** Team → Buy list groups everything paid by where to buy it. Tick items as you go, then press **Mark N orders bought**.
- **Requests:** Team → Requests. Write one delivered price and save; customers with an account get it by email, and there's a WhatsApp button for everyone else.
- **Unpaid orders** cancel themselves after 48 hours. Gift bag money goes back to the bag.
- **Prices or products changed?** Ask Claude to rebuild. The server's price list (`src/catalog.json`) must match the shop, and the build regenerates both together.

## For developers

- `npm test` runs 29 end-to-end checks of the server with fake Google, PayTR, Resend, Telegram and Access.
- `npm run dev` starts the whole store on http://localhost:8787 with a fake PayTR page and email codes printed in the terminal. The team dashboard works at http://localhost:8787/team/.
- Node 22.5 or newer. No dependencies.
