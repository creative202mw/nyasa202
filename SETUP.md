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

> **Card payments are paused (December 2026).** PayTR declined the application, so the `PAYTR_*` settings stay empty. With no card company set up, the shop never shows card logos or a card company's name. At checkout, Malawi customers pay by mobile money (4e). Everyone else places the order and gets **Get payment details on WhatsApp**: send them how to pay, then mark the order paid in the Team Hub. The card code is still in place. If a card company signs you up later, add its keys and the card option comes back, with generic wording. The legal pages and footer show the shop (Nyasa202 · Creative202), the email and the WhatsApp number only: no personal name, home address or ID.

## 4. Add the settings and secrets

Cloudflare → **solitary-firefly-5168 → Settings → Variables and Secrets → Add**. Use type **Secret** for anything marked secret, **Text** for the rest.

| Name | Type | Where to get it |
|---|---|---|
| `SESSION_SECRET` | Secret | Any long random text, 40+ characters (use a password generator). Never share it. |
| `TEAM_EMAILS` | Text | Emails allowed into the Team Hub, separated by commas. **The first one is the owner** (can change roles, rates and send store updates). Start with `creative202mw@gmail.com`. |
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
| `PAYCHANGU_SECRET_KEY` | Secret | Optional, for kwacha by mobile money. See 4e. |
| `PAYCHANGU_WEBHOOK_SECRET` | Secret | Optional. See 4e. |
| `APPLE_SERVICES_ID` | Text | Optional. See 4f. |
| `WHATSAPP_TOKEN` | Secret | Optional. See 4g. |
| `WHATSAPP_PHONE_ID` | Text | Optional. See 4g. |
| `ALLRATES_API_KEY` | Secret | Optional. Lets the lira rate compare the banks' own boards (Ziraat, İş Bankası, Akbank…). See 4h. |
| `OPEN_HUBS` | Text | Optional. Which stores take orders, e.g. `TR` or `TR,ZA`. Leave it out and only Turkey is open; South Africa and India show as *Coming soon*. |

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

### 4e. Kwacha by mobile money (PayChangu)
Customers paying in kwacha choose at checkout: **Mobile money** (Airtel Money or TNM Mpamba, exactly the price in the shop) or **Visa or Mastercard** (charged in lira on PayTR; their bank converts at the official rate). Rates are never shown.
1. Sign up at paychangu.com and finish the business verification so the account can take live payments.
2. Dashboard → **Settings → API Keys & Webhooks**. Copy the **live secret key** into `PAYCHANGU_SECRET_KEY`.
3. On the same page add the webhook URL `https://www.creativeincmw.com/api/paychangu/webhook`, tick all the boxes and save. Copy the **webhook secret** into `PAYCHANGU_WEBHOOK_SECRET`.
4. Nothing else: the mobile money choice appears by itself once the key is set. Payments are only marked paid after the server asks PayChangu directly, and an hourly check catches any missed webhook.

To try it first, put the **test** secret key in `PAYCHANGU_SECRET_KEY`, pay one small order, then swap in the live key.

### 4f. Sign in with Apple
Needs an Apple Developer account (developer.apple.com, yearly fee).
1. **Certificates, Identifiers & Profiles → Identifiers → +** → **App IDs** → description `Nyasa202`, bundle ID `com.creativeincmw.app` → tick **Sign in with Apple** → Register.
2. **Identifiers → +** → **Services IDs** → description `Nyasa202 web`, identifier `com.creativeincmw.signin` → Register. Open it, tick **Sign in with Apple** → **Configure**: primary App ID = the one above; **Domains**: `www.creativeincmw.com` and `creativeincmw.com`; **Return URLs**: `https://www.creativeincmw.com/api/auth/apple/return`. Save.
3. Put the Services ID (`com.creativeincmw.signin`) in `APPLE_SERVICES_ID`. There is no secret to store.
4. So emails reach people who hide their address: **Services → Sign in with Apple for Email Communication → Configure** → add the domain `creativeincmw.com` and the address `orders@creativeincmw.com`.

### 4g. WhatsApp messages (optional)
Customers get their payment link, payment confirmation, each order step and their quotes on WhatsApp. Until this is set up the shop works the same, just without those messages.
1. business.facebook.com → **WhatsApp Manager** → add a phone number that isn't already on the WhatsApp app (a new SIM is easiest) and verify it.
2. **WhatsApp Manager → Message templates → Create**, category **Utility**, language **English**. Create these three, word for word:
   - `nyasa_pay_link`: Hello {{1}}, to confirm your Nyasa202 order {{2}}, pay {{3}} securely here: {{4}} The link works for 48 hours.
   - `nyasa_order_update`: Hello {{1}}, an update on your Nyasa202 order {{2}}: {{3}}
   - `nyasa_quote_ready`: Hello {{1}}, your Nyasa202 quote for request {{2}} is ready: {{3}} Reply here to accept or ask us anything.
   - `nyasa_news` (category **Marketing**, only sent to customers who said yes): Hello {{1}}, {{2}}: {{3}} Reply STOP to stop these messages.
3. **Business settings → Users → System users → Add** (Admin) → **Generate token** for your WhatsApp app with `whatsapp_business_messaging` permission, never expiring. Put it in `WHATSAPP_TOKEN`.
4. **WhatsApp Manager → Phone numbers** → copy the **Phone number ID** (not the number itself) into `WHATSAPP_PHONE_ID`.
5. Team → Today shows when the last message went through, or why it didn't.

### 4h. Bank rates for the lira (optional)
Without this, automatic lira mode still compares the central bank (TCMB), the open market and your own quotes such as SFX.
1. Sign up free at allratestoday.com (no card) → **Dashboard** → copy the API key (starts `art_live_`).
2. Put it in `ALLRATES_API_KEY` (Secret). The free plan allows 300 calls a month; the hub uses one call every 3 hours (about 240 a month) and stops before the limit. On a paid plan, add `ALLRATES_MONTHLY` (Text) with your plan's number.

## 5. Lock the team area (Cloudflare Access)

The dashboard at `/team` and its API only open for people you list, signed in with a one-time code sent to their email.

1. Cloudflare → **Zero Trust** (free for up to 50 people). Choose a team name, for example `nyasa202`. Your team domain is then `nyasa202.cloudflareaccess.com` → put that in `ACCESS_TEAM_DOMAIN`.
2. **Settings → Authentication** → make sure **One-time PIN** is on.
3. **Access → Applications → Add an application → Self-hosted**.
   - Name: `Nyasa202 team`. Session: 24 hours.
   - Public hostnames, add four: `www.creativeincmw.com` path `team`, `www.creativeincmw.com` path `api/team`, `creativeincmw.com` path `team`, `creativeincmw.com` path `api/team`. Check all four are there: if the `www` + `team` row is missing, the dashboard shows *Team only* with a **Sign in** button instead of the login.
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
- **Leave Bot Fight Mode off.** On the free plan it can’t skip the PayTR and PayChangu callbacks and would block payment confirmations. Turnstile and the rate limits protect sign-in instead.

The site already sends strict security headers (Content-Security-Policy, HSTS, no framing, no sniffing) from `public/_headers`, and the API adds its own.

## 7. Check it works

1. Open `https://www.creativeincmw.com/api/config`. You should see `"payments":true`, your Google client ID, and `"mobile":true` / your Apple ID once those are set.
2. Open `https://www.creativeincmw.com/team` → enter your email → type the PIN → the **Today** page shows a **Setup** list. Everything should be green except "Charge in GBP/EUR/USD" (optional).
3. Press **Send a test alert**. It should arrive in your Telegram group.
4. On the shop, sign in with your email, add something small, check out, and pay (mobile money in Malawi, or mark it paid in the hub after paying by the details you sent). The order appears in **Team → Orders** as *Paid · to buy*, and Telegram pings you.
5. Once PayChangu is set: check out in kwacha, choose **Mobile money**, pay a small amount. You land on a *Payment received* page and the order turns paid.

## Team Hub

`https://www.creativeincmw.com/team` (also on phones). Press **Ctrl K** (⌘K on Mac) or **/** to search orders, customers and actions; **g** then a letter jumps to a page (g o orders, g b buy list, g x rates…).

- **Lira rate (Rates page):** the lira you get for $1. Turkey items are priced from their lira cost at this rate (Malawi and Zimbabwe), and card payments in lira use it. Two ways to run it:
  - **Auto · best rate:** every hour the hub checks the central bank, the open market, the banks (with 4h) and your own quotes, ignores anything more than 8% away from the rest, takes the **highest USD buying rate**, takes off your safety margin (0 to 10%) and updates the shop when it moves 0.5% or more. Telegram is told when it moves 1.5% or more. A jump over 8% waits until someone taps **Apply**. Switch any bank off if you can't use it.
  - **By hand:** type the rate and save. Typing a rate also switches Auto off, so the two never fight.
  - **Your quotes:** add what SFX (or any exchange office) gives you today. A quote counts for 26 hours.
- **Kwacha rate (Rates page):** the kwacha per dollar the shop uses. Type today's rate and save: kwacha prices, delivery and mobile money payments change at once. Card payments and dollar prices don't. Orders already placed keep their price. A jump of more than 25% asks for a second tap. Every change is logged with who made it, and Telegram is told.
- **Products (keep, swap, bring in):** the shop counts, anonymously, how often each item is shown in a list, opened, saved or tried on, bagged and bought, plus what people search for (no names, accounts or cookies; emails and phone numbers typed into search are dropped). Each item gets a verdict: **Star**, **Rising**, **Check price** (opened a lot, rarely bagged), **Bagged, not bought**, **Swap out** (shown a lot, little interest), **Keep** or **Learning** (not enough views yet). **Hide** takes an item out of the shop at once, no rebuild; **Show** brings it back. Set a **limit** if your plan caps how many items can run: the page shows how many you are over and which items to rotate out first (never ones that sold, are rising or are in bags). **Bring in more** compares each category's share of interest with its share of items, and **Searched, not found** lists what people want that you don't have. Give new counts a week before acting on Swap out.
- **What we paid and profit:** in any bought order, type the lira you paid the supplier. The hub turns it into dollars at that day's lira rate and shows the profit and margin on the order; **Insights → Profit** adds them up. Today reminds you when three or more bought orders have no cost.
- **Customers hear about every step.** Marking an order paid, moving it on (Reserved, Checked and photographed, On the way, Arrived, Collected) or adding a payment link tells the customer straight away: in their account (with a pop-up the next time they open the shop, or within two minutes if it's open), by email, and on WhatsApp once the WhatsApp API (4g) is on. Until then the order shows **Send on WhatsApp too**, one tap with the message ready. Moving many orders at once lists everyone to message. Team notes are never sent.
- **Many orders at once:** Orders → **Select**, tap the orders, then move them all to Bought, Checked, On the way, Arrived or Collected. Each customer is told as usual. (It never cancels; do that one by one.)
- **Quick WhatsApp replies:** every order with a phone number has one-tap messages (payment reminder, we bought it, photo check, running late, ready to collect, thank you) with the name, order number, total and city filled in. Add your own in **Team & setup** using {name}, {order}, {total} and {city}.
- **Morning digest:** at 08:00 Istanbul time Telegram gets yesterday's sales, today's to-do, anything urgent, both rates and what shoppers searched for. Owner or manager can turn it off or send it now in **Team & setup**.
- **Spreadsheets:** owner and managers can download orders (with cost and profit) from **Insights**, and customers (with their update choices) from **Customers**. They open in Excel or Google Sheets.
- **Profiles:** click your name at the bottom left to add a photo, your name, a colour and light/dark mode. Everyone sees who is online and on which page.
- **Roles:** Team & setup. Owner (first in `TEAM_EMAILS`) can do everything; **managers** can also change rates and send store updates; **staff** handle orders, buying, requests and returns.
- **Team notes:** every order, customer and request has notes only the team sees. Type **@name** to ping someone: they get a bell in the hub and a Telegram message. **I'm on it** shows who is handling what.
- **Needs you:** the Today page lists what is late (paid but not bought after a day, unanswered requests, returns, failing alerts, an old kwacha rate).
- **Store updates:** write a message, pick who gets it (country, interests, buyers or not), send yourself a test, then send. Only customers who said yes get it, every email has a one-tap unsubscribe, and members also see it in their account inbox.
- **Insights and Activity:** sales in dollars per day, best sellers, cities, request conversion, subscribers; and a log of every change with who made it.

## What customers get when signed in

A member card with their photo, orders on every device, saved items synced across devices, an inbox (order steps, quotes, store news), faster checkout, and a choice of store updates by email and/or WhatsApp with interests. First-time visitors get a short guided tour of the shop; first sign-in gets a welcome that offers updates (off unless they tick it). Signing in to pay skips the welcome so checkout isn't interrupted.

## Store settings (Team Hub → Store settings)

Owners and managers change these; staff can look. Every change is saved under "Changes" and posted to the team chat.

- **Prices and delivery.** Air freight per kilo and margin for Malawi and Zimbabwe, door delivery fees, the Zimbabwe freight split, and bulk discounts. The preview shows what shoppers will pay before you save. Prices in the shop and at checkout recalculate by themselves. A change that moves prices more than 12% on average asks you to confirm, so a typo (90 instead of 9) never goes live.
- **Item weights.** Freight is charged by the kilo, so if you weigh an item and it's heavier or lighter than the shop thinks, correct it here and its price follows.
- **Shipment days.** Order-by day, departure day and days to collect for each country. The shop's countdown and arrival dates come from these.
- **Announcement.** One line at the top of the shop (instead of "Free delivery…"), with an optional search when tapped and an end date. Supplier names are refused.
- **Pause new orders.** For holidays or a missed flight. Shoppers can still browse and fill their bag; checkout shows your message and the server refuses new orders until you switch it off.

## The wider Turkey range (December 2026)

The Turkey shop now carries about 1,290 items (1,035 added): best-sellers rated 4.2 or more with at least 40 reviews, curated for Malawi and Zimbabwe, named and described in English, and marked "New". In the Team Hub each one still has its "Buy" link to the source listing; shoppers never see it.

- Photos for the new items are served from our own address (/i/…). The server fetches each photo once and keeps it at the edge, so the supplier's name never shows in the page.
- Weights are estimates by type of item (a 24-piece dinner set counts as about 8.5 kg). Correct any you weigh in Store settings → Item weights and the price follows.
- Perfumes and battery trimmers are in the range: check your cargo company accepts them by air before you take an order.

## Spotlight (Team Hub → Store settings → Spotlight)

Pick 3 to 16 items for a row near the top of the shop's home page (with your own title), and put a small badge (Hot, New, Limited, Team pick, Back in stock, Best seller) on any item.

## Shipments (Team Hub → Shipments)

Tick paid orders and pack them into a shipment for Malawi or Zimbabwe. Add the tracking number, the weight on the scale and what the freight cost: the page compares it with what prices assume per kilo and warns you when freight is eating margin. "Packing list" prints a checklist. "Mark sent" moves every order to On the way and tells each customer; "Mark arrived" tells each one it's ready, with their collection code.

## Collection codes and ratings

When an order arrives, the customer gets a 4-digit collection code in their account and in the arrival message. In the order, type the code they show you and press "Check and mark collected". The hub never shows the code, so a parcel only goes to the person who ordered it. ("Hand over without a code" still works, and the Activity log records which was used.)

After collecting, the order card asks for a 1–5 star rating. Ratings of 3 or less go to the team chat straight away and show on Today; Insights shows the average and the latest comments.

## Prices and delivery wording

Every price on the store already includes delivery to the pickup point (and, in Zimbabwe, import duty). So the store says it plainly:

- Malawi: a strip under the header reads "Free delivery to your pickup point · No fees at collection", each product card has a small "Free delivery" tag, and the bag shows "Delivery to your pickup point: Free".
- Zimbabwe: "Import duty included · Nothing to pay at collection".
- If you ever add a delivery fee, take these lines out first (v18/promo18.js), so the store never promises free delivery and then charges for it.
- While card payments are paused, no page promises "pay by card". Malawi shows Airtel Money, TNM Mpamba or bank transfer; everyone else is told the payment details come on WhatsApp.

## Gift bags while payments are by hand (Team Hub → Gift bags)

There's no card page yet, so a new bag (or a top-up) waits for the money to arrive in your account:

- The sender sees **One step left: pay £50**, with your payment details, the bag number to use as the reference and an **I've paid** button. They get the same details by email.
- Write your details once in **Team Hub → Gift bags → How senders pay you** (bank transfer, Wise, Mukuru, mobile money). Supplier names are refused.
- Bags waiting for money sit at the top of Gift bags and on **Today**. They turn urgent when the sender taps I've paid, or after a day. When the money lands, type the amount that arrived and press **Payment received**. The bag goes live, the sender gets the link by email and in their account, and the sidebar badge clears.
- **How to pay** emails the details again. **×** clears a payment that isn't coming.

## Finds: a search never dead-ends (Team Hub → Finds)

When a search finds little or nothing, the shop shows a **Find it for me** card. One tap sends the search to you; signed-in shoppers don't retype anything.

- **Asked for** lists those requests. Press **Found it**, add a photo (upload it, or paste the image address from where you found it), the name, the lira price and the packed weight. The shop price for Malawi and Zimbabwe shows as you type, using the same numbers as every other Turkey item.
- Saving tells the shopper by email, WhatsApp and their account inbox. The item shows on their home page under **Found for you**, ready to add to their bag. It checks out like any other item, and your source link shows in the order and the Buy list. Shoppers never see the source.
- Switch on **Add to the shop for everyone** to make it a normal shop item that comes up for its search words. **Searched, found nothing** lists the last 14 days of searches that came up empty. Tap one to add an item for it.
- To hide an item, open it and switch **Show it** off.

## Sign-in: Face ID / fingerprint, Google, email code

- **Passkeys (Face ID, Touch ID, fingerprint, screen lock)** work now with nothing to set up. After someone signs in with an email code, the shop offers "Sign in with Face ID next time?". Their account page lists their devices, under **Sign-in and security**, where they can add or remove one. Only a public key is stored on our side.
- **Google** is on (since 18 December 2026). It lives in the Google Cloud project **creative202** under creative202mw@gmail.com: Google Auth Platform → app "Nyasa202" (in production), client "Nyasa202 shop", allowed on `https://www.creativeincmw.com` and `https://creativeincmw.com`. The client ID is public by design and sits in `wrangler.jsonc` as `GOOGLE_CLIENT_ID`. The client secret isn't used. Adding a logo to the Google sign-in screen makes Google review the app first, so leave it off unless you want to wait for that.
- **Apple** needs a paid Apple Developer account (`APPLE_SERVICES_ID`, `APPLE_TEAM_ID`); the code is ready for it.

## The app (home screen)

The shop installs like an app: on Android and computers people get an **Install** card from their second visit, and on iPhone a short "Share → Add to Home Screen" hint. Installed, it opens full screen. Pages and photos are kept on the phone, so it opens fast, saves data, and keeps browsing on a weak signal. Prices, the bag and checkout always come live from the server. The account page has a **Nyasa202 on your home screen** card too.

## The shop learns from searches

- Every search is counted anonymously. When the same search finds nothing five or more times in a week, the team chat gets a message naming it and saying how many signed-in shoppers are waiting. Team Hub → Finds lists these searches with a **waiting** count.
- When a search finds little, the shop remembers it on that shopper's device. Signed-in shoppers' searches are also kept on the server for 60 days, and deleted with their account. When a matching item arrives, two things happen. Their next visit opens with **"You looked for … It's here now"**, plus a short toast. Signed-in shoppers also get an email and an account message the moment you add it to the shop for everyone, sent once.
- The search box's **Trending now** chips follow what people really searched for this week, as long as the shop has results for it. The home page also gains a **Popular this week** row once there's enough data, ranked by what was bagged, saved and viewed.
- New items still come from you (Finds) or, later, a supplier feed. The shop just makes sure the right people hear about them.

## A feed for each shopper

- The shop learns from what each person looks at, bags and saves. It tracks departments and aisles, and also tags (gifts, work wear, weddings and events), brands, and the price range they usually buy in. It ranks everything with that, so "Recommended for you" really is.
- On a first visit, the home page asks **"What are you shopping for?"** with one-tap choices. Then the shop rearranges itself: up to two rows made for their strongest interests, for example "Beauty you'll love" or "For your next big day", followed by **Little extras**, small things under about $10 that slip into any bag. Shoppers can change their choices any time under **Your shop is built around** on the account page.
- Everything stays on the shopper's own phone, and turning personalisation off in settings switches it off.
- The interest picker offers **Phones and tech**, **Car and motor**, **Hobbies** and **Gifts** now that those departments have items.

## New departments (December 2026)

- **Tech and gadgets** (chargers and cables, earbuds and speakers, smartwatches, laptop stands, mice and keyboards, SSDs, flash drives and memory cards, phone stands and tripods, gaming controllers), **Car and motor** (phone holders and car chargers, seat covers, mats, steering wheel covers, organisers, dash cams, car care, motorbike gloves and helmets), **Gifts and cute finds** (charms and plushies, sticker books and 2027 planners, mugs, gift sets, candles, party décor, photo frames) and **Hobbies and play** (crochet kits, jigsaws, chess sets, table games, ukuleles, camp chairs).
- New aisles: Kids → Toys and building, Home → Small appliances and Storage, Beauty → Straighteners and dryers, and more wigs.
- 239 items, all best-sellers rated 4.2 or more with 40+ reviews. Left out on purpose: power banks and loose batteries, liquids such as paints and lip gloss, food, and phone cases that fit only one model. Very bulky things (air fryers, pairs of camp chairs) were also left out because air freight charges by size.
- Kettles, blenders, toastie makers, straighteners and dryers say in their description that they come with a **European two-pin plug**. Malawi uses UK-style three-pin sockets, so shoppers need an adapter.
- Helmets are priced at 4 kg because the box is big for its weight.
- The department menu now only lists aisles that have items, so Tech in Shop Turkey shows its own aisles and not the South Africa solar ones.

## Day to day

- **Today:** the first screen. What to buy, what's unpaid, requests to quote and returns, the order pipeline, setup status and the last 30 days. Tap any number to jump to that list.
- **Orders:** Team → Orders. Tap one for items, supplier links, the customer's WhatsApp, payment links (card or mobile money), and a big button for the next step. Customers get an email and a WhatsApp message at each step.
- **Delivery:** orders go to a city (Lilongwe, Blantyre, Mzuzu, Zomba, Harare, Bulawayo). When you mark one **Arrived**, the order shows a WhatsApp button to arrange collection, or door delivery for a fee they pay then.
- **Buying:** Team → Buy list groups everything paid by where to buy it. Tick items as you go, then press **Mark N orders bought**.
- **Requests:** Team → Requests. Write one delivered price and **Save and send**. Customers only see a price once you send it: by email and WhatsApp, and in their account, where they can accept or say no.
- **Unpaid orders** cancel themselves after 48 hours. Gift bag money goes back to the bag.
- **Prices or products changed?** Ask Claude to rebuild. The server's price list (`src/catalog.json`) must match the shop, and the build regenerates both together.

## For developers

- `npm test` runs 52 end-to-end checks of the server with fake Google, Apple, PayTR, PayChangu, Resend, Telegram, WhatsApp and Access.
- `npm run dev` starts the whole store on http://localhost:8787 with fake PayTR and PayChangu pages and email codes printed in the terminal. The team dashboard works at http://localhost:8787/team/. `NO_PAYCHANGU=1` hides mobile money.
- Node 22.5 or newer. No dependencies.

## Searches: what shoppers look for (December 2026)

- **Team Hub → Searches** shows every search made in the shop, by people who are signed in and people who aren't. For each search it shows: how many times it was searched, how many different people searched it, the share who weren't signed in, its department, whether the shop has it now (nothing, only a few, or found), how many people are waiting to hear, and whether it's going up or down.
- **By department** shows which departments people search most, and in gold how much of that the shop couldn't answer.
- Tap **Next round** on any search to put it on the shortlist for the next product round. **Copy the list** copies it out, and **CSV** downloads the full table.
- "Different people" comes from a random key the shop keeps on each device; only a hash of it is stored, never a name, email or account. Searches that look like a phone number or email are never kept. Nothing is recorded when a shopper turns personalisation off or their browser asks not to be tracked.
- **Without an account:** when a search finds little, the shopper can leave an email ("Notify me"). Signed-in shoppers are added automatically. Every hour the server checks the current shop against what people are waiting for. When there's more than there was when they searched, each person gets one email (and signed-in shoppers an inbox message), and their request is deleted. Guest emails are kept for 60 days at most.
- **Problems shoppers hit**, at the bottom of Searches, groups errors the shop showed people (for example a failed Face ID or Touch ID setup) by device and browser. No names or emails are kept.

## Member deals

- Each Monday the server picks a set of items: half from what people view and bag most, half from the rest, with no more than a quarter from one department. For signed-in members those items are a little cheaper all week. Guests see the regular price with a "Members −5%" badge and a "Sign in free" link; members see "Member price". Checkout charges members the member price.
- The regular price is the real price outside the deal week, so the saving is genuine. The default is 24 items at 5%. Change it in **Team Hub → Store settings → Member deals**; 0 turns it off. A member price never goes below the item's floor price.
- The account page also has a **Member perks** panel: this week's member deals, price-drop alerts on saved items (items saved at a higher price are flagged), searches the shop is watching for them, and what's new. It greets people by time of day and capitalises their first name.

## New arrivals

- Each product round is a "batch" built into the shop. Returning shoppers see one "New since your last visit" card, with items matching their interests and browsing first, department chips, and "See all new" (the **New in** collection at /#col-new). First-time visitors don't see it. It never opens over checkout, sign-in or another open window.

## Finding Nyasa202 on Google

- Search engines get plain, fast pages: **/shop** (all departments), **/shop/<department>**, **/shop/<department>/<aisle>** and **/p/<item>**. Each has real prices from the same pricing checkout uses, plus Product, Breadcrumb and OnlineStore data for Google. **/sitemap.xml** lists them all, and robots.txt points to it. Every page links back into the shop. None of them name suppliers or exchange rates.
- The home page has a proper title and description, a share picture (/img/og.jpg) for WhatsApp and Facebook previews, and a search box Google can show (/search?q=… opens the shop's search).
- The bare domain (creativeincmw.com) now redirects to www.creativeincmw.com, so Google sees one address.
- **Done (18 Dec 2026):** https://www.creativeincmw.com/ is verified in Google Search Console under creative202mw@gmail.com (HTML file `google8e73650b2d650961.html`, set as `GSC_FILE` in wrangler.jsonc; keep it, or the site loses verification). sitemap.xml is submitted (1,827 pages found). Check Performance and Pages there after a few days.
- How it was set up, if it ever needs redoing: **add the site to Google Search Console** (search.google.com/search-console) with the Creative202 Google account. Choose "URL prefix" with https://www.creativeincmw.com and the "HTML file" check. Put the file name Google gives you (like google1234abcd.html) in the worker setting `GSC_FILE` (Cloudflare → Workers → solitary-firefly-5168 → Settings → Variables), wait a minute, press Verify, then submit `sitemap.xml` under Sitemaps. Do the same in Bing Webmaster Tools, which can import from Google.

## Face ID and Touch ID

- The shop names the right thing for each device: Touch ID on a Mac, Face ID on iPhone and iPad, Windows Hello on a PC, and fingerprint or face on Android. If setting it up fails, the message says what to do, and the failure shows in Searches → Problems with the browser and device, so a pattern is easy to spot.

## Round two of products (December 2026)

- 190 more best-sellers (rated 4.2+ with 40+ reviews), chosen to answer common searches the shop couldn't before:
  - Beauty: satin bonnets, claw clips, detangling brushes, makeup brushes, manicure sets.
  - Modest wear: prayer mats, tasbih and counters, underscarves, hijab tape.
  - Home: flasks, lunch boxes, pans, knives, storage jars, hangers, LED strips, cushion covers, tablecloths.
  - Sports: resistance bands, yoga mats, skipping ropes, goalkeeper gloves, shin guards, sports bags.
  - Tech: UK three-pin plug adapters (so the European-plug kettles and hair tools work in Malawi), webcams, headphones, lapel mics, screwdriver sets.
  - Kids: dummies, pencil cases, lunch bags, colouring and craft sets, toy cars.
  - Accessories: umbrellas, packing cubes, belts.
  - Hobbies: sewing kits.
- New aisles: Beauty → Bonnets, clips and brushes, and Makeup brushes and nail kits; Modest wear → Prayer mats and tasbih; Sports → Fitness and yoga, and Sports bags; Tech → Plug adapters; Accessories → Umbrellas and travel.
- Left out on purpose: nail polish and other liquids, battery-powered nail drills and toys that need loose batteries, personalised items (with a printed name), and bulky cookware sets.
- Returning shoppers see these in the "New since your last visit" card. The shop now has 2,022 items from Turkey.


## Round three of products (19 December 2026)

- 79 more best-sellers (rated 4.2+ with 40+ reviews), found signed out:
  - Tech: iPhone cables, 20–65W chargers (European plug, so the description points to the UK plug adapters), Redmi Watch 6 Active, Smart Band 11 Active, earbuds, gamepads, scientific calculators (Casio FX-82MS for exams).
  - Car: vent and grille phone holders, seat-back and boot organisers, headrest hooks, universal seat covers, microfibre cloths.
  - Gifts: a silver "I love you in 100 languages" necklace, candles, handmade 3D mugs, photo frames.
  - Hobbies and sport: camping chair, ukuleles, 1000-piece puzzles, gym bags, pilates balls.
  - Modest wear: velvet, padded and children's prayer mats, tunics. Travel pillows. A cot canopy net. Storage boxes. Educational toys.
  - Beauty: Grundig and Philips straighteners, makeup sponges. Men's pyjamas, party dresses, leather shoes, handbags.
- Left out on purpose: power banks (not allowed as air cargo), personalised items, perfume sets and other liquids, car-model-specific seat covers.
- They are batch "r2" in NY_NEWB, so returning shoppers get them in "New since your last visit"; the newest round wears the New badge. The shop has 2,101 items from Turkey.
- How a round is added now that the old build folder is gone: the product lines go into public/app.js after the last `add("tr-n…` line; src/catalog.json, src/seo.json and src/sources.json get the new items merged in (run tools/gen_catalog.py against a local copy of public/ for the prices, then merge, because the local copy leaves out the South Africa and India items); after deploying, the photo paths are sent once to /api/ingest/img.

## Fixes (19 December 2026)

- iPhone and iPad: the haptic tick is made by tapping a hidden switch, and that tap reached the page, so anything that closes when you tap elsewhere (Deliver to, menus) closed as it opened. The page no longer hears it.
- Currency switch beside Deliver to (beside the search bar on phones).
- Profile photos: the server refused requests over 32 KB, and iPhones can't make the small WebP pictures computers make, so their photos were too big. The limit is higher and the picture is shrunk until it fits. Same for Team Hub photos.
- Product photos show whole on tablets too, with the card's photo shown at once while the sharp one loads.
- Deal badges show the real saving (a deal never goes below the floor price, so some said −35% when the price was 16% lower).
- Light mode has a soft colour wash and gradient buttons; dark mode a fainter one.
- Light mode depth (later the same day): the page colour is a porcelain tinted by the theme colour with golden-hour warmth (no more peach, mint and violet), and surfaces sit at three heights: cards, tiles, chips and the header rest on soft shadows and lift when you point at them; the hero floats on a deep shadow with a glow of the theme colour; department photos have a white ring like prints on a table. All of it is light mode only, in the "v27" block at the end of index.html's styles.
- Motion (19 Dec 2026, the "v28" blocks in app.js and index.html): three soft glows behind the page orbit with your place on the page and swirl when a new page opens; products on screen sway on a spring when you scroll fast (the further right, the more they lag, like a wave); the hero photo sinks slower than the page; pages rise into focus; a light sweeps under the header on each page change; the first products on a page and in each section arrive one after another; taps ripple in the theme colour. Off for people who ask their phone for reduced motion; the glows and the sway are off on low-memory phones and with Data saver on. To go back to the look before it, revert the two "Motion:" commits.
- Header, tab bar and the department filter bar (19 Dec): frosted glass instead of a solid band with a line. The header glass thins towards its lower edge so it meets the page with no step; at rest nothing below it is covered, and a short soft fade appears only while content scrolls underneath (the html.scrolled class). "v29" in index.html's styles. The tap effect no longer changes a button's layout (that had made the New arrivals department chips miss the tap); those chips now open "New in <department>" (#col-new-<department>).
- 19 Dec, evening:
  - **Old version on some browsers and phones.** A browser that visited a much older version of the shop could keep an old offline copy and keep showing it. Two fixes: the offline helper (public/sw.js, now ny-shell-v27) deletes every cache it doesn't use and reloads tabs that came from a very old copy; and when a browser checks for an old helper at another address (it sends a Service-Worker header), the server answers with one that clears the old copy, removes itself and reloads the tab (CLEAN_SW in src/worker.js). Note: static files are served before the worker (see run_worker_first), so the bare-domain redirect in the worker only applies to addresses that aren't files.
  - **Back-to-top button** above Ask Nyasa, shown once you are a screen down.
  - **Phones:** Deliver to and the currency switch share one pill in the top row ("flag Malawi | MK"); the country name hides on very narrow phones.
  - **Turkey chip:** the selected-country glow is now a soft lift, so it no longer shows as a lit box.
- 20 Dec:
  - **Google's link showed an old-looking shop.** Google lists http://creativeincmw.com/. Static files are served before the worker, so that address served the shop, but /boot.js was redirected to www, and the page's security policy only runs scripts from its own address. The shop then started without its live settings: no accounts, Taste of Home switch showing, old sign-in wording. Now "/" and "/index.html" run the worker first (wrangler.jsonc), so the bare domain and plain http move to https://www, and /boot.js is never redirected.
  - **South Africa and India.** Team Hub → Store settings → "Stores on the shop" sets each to Hidden (the default), Coming soon or Open. Stored as row.hubs in meta 'store'. boot.js sends NY_HUBS (open) and NY_HUBS_SHOW (visible); checkout, member deals and search pages follow openHubs(). With Turkey alone, the country switch is gone, the categories take its row, the Deliver to panel drops "Shop from", "for now" and the data saver row, and phones get a two-row header.

## 20 Dec — Team Hub "Money" tab (profit on every order and item)

- New tab: Grow → Money. Server side is `src/finance.js`, routes `GET /api/team/finance?days=7|30|90|365`, `GET /api/team/finance/prices`, `POST /api/team/expenses`, `DELETE /api/team/expenses/<id>` (adding/removing expenses needs owner or manager).
- Each paid order's profit = what the customer paid − items from Turkey − air cargo − duty and VAT (Zimbabwe) − payment fees.
  - Items: the lira typed on the order (Orders → open one → What we paid) at that day's rate; until then the catalogue lira at today's rate (marked "est.").
  - Cargo: the shipment's freight bill ÷ its kg × the order's kg once the shipment has a cost; until then the store's freight rate per kg (marked "est.").
  - Payment fees: Zimbabwe uses its existing fee; Malawi uses the new "Payment fees" setting (Store settings → Malawi, default 0%). It only feeds the Money figures; prices don't change.
- Also shows: margin and markup, average order, profit per order, where each sales dollar goes, cash waiting/owed/needed to buy/on the way/held in gift bags, daily sales and profit, per-product and per-department profit, every shop item's margin (price floor flagged), and business expenses → net profit.
- New D1 table `expenses` (auto-created).
- The order page's "What we paid" card now shows the full cost breakdown and an estimated profit before anything is typed.

## 20 Dec (afternoon) — full sweep: load speed and glitches

Tested end to end on the local runner (real worker + local database) on phone, tablet and desktop, light and dark: every shop page, every pop-up and sheet, sign-in, bag, a full mobile-money checkout, and every Team Hub tab, tapping every control and logging errors. 52 server checks pass.

Fixed:
- Product photo morph sometimes aborted with "duplicate view-transition-name: pmart" (open, close quickly, open another): leftover names are cleared first, and errors are caught.
- Checkout review step: "Place order" sat below the fold on phones (needed a scroll to find). The checkout and filter footers now stay pinned at the bottom of the sheet; the pay button wraps instead of widening the sheet.
- Tablets (761–1099 px, e.g. iPad): the search box was squeezed to "Searc"; it now gets its own full-width row under the logo and controls.
- Home page downloaded 7 full-size (800 px, 100–215 KB) photos for tiny tiles (swipe and budget tiles): small spots now use the 400 px photo and load lazily (about 1 MB less per home visit). The swipe deck and press-and-hold preview still use 800 px.
- Product sorting scored each item ~10x per sort; now once (faster home and category pages on phones).
- Phones that can't keep up while scrolling (most frames over 30 ms) drop the card sway and keep the drifting light; the phone/desktop check no longer forces a style pass on every scroll.
- `app.js` and `intro.js` (always loaded with ?v=) are cached for a year; repeat visits no longer re-check them.
- Store visibility: a store marked "Coming soon" could still take orders if OPEN_HUBS listed it. Now only "Open" in Team Hub → Store settings opens South Africa or India; the products report uses the same rule.
- Store settings: the Malawi "Payment fees" unit text overlapped its value; the unit is now just "%".

## 20 Dec — payment-gateway underwriting (2Checkout / Verifone): legal identity, policies, checkout

**Company details live in one file: `src/company.js`.** `node tools/build-policies.mjs` writes from it:
`public/terms.html`, `privacy.html`, `refund-policy.html`, `shipping-policy.html`, `contact.html`, `about.html`, `public/seller.js`,
the company footer and "archived" notice on the 11 Turkish documents, and the footer of `paid.html`. The worker's
server-rendered pages (`/shop`, `/p/…`, sitemap) import `src/company.js` directly. A test fails if any generated file is stale.

- Legal entity: CREATIVE202 LTD (Private Limited by Shares), Company No. COY-Q4AFVVE, incorporated in Malawi on 2 October 2026
  under the Companies Act, No. 15 of 2013. Registered office: Mtawali Properties, Plot No. 188, Kalulu Ring Road, Area 47,
  Lilongwe, Malawi (from the tenancy agreement). Operations: Istanbul, Türkiye (city only, on purpose).
- **Corporate TIN: pending registration with MRA.** Add it as `tin` in `src/company.js` once issued and rebuild. Never show a
  placeholder or a director's personal TIN. Directors'/shareholders' personal details stay off the site.
- Policies are effective 20 December 2026. The version accepted is stored with each order (`totals.terms`, plus `terms_at`).
- Checkout: the review step's box now accepts the Terms of Sale and the Refund and Returns Policy (server still requires
  `agree: true`); the bag shows "Free returns within 14 days…" with links under Checkout; "Sold by CREATIVE202 LTD".
- Turkish documents (written for PayTR) stay online at their old addresses, marked archived, `noindex`, with the company footer.
  The shop footer links to them once ("Türkçe metinler (arşiv)").
- Older legal pages no longer show "[address to be added]"-style placeholders: a missing detail is hidden.
- No card data is ever typed into the site: the prototype card-number/expiry/CVC fields (checkout, gift bags, family pay link)
  were removed; card payments only happen on the provider's hosted page.
- Live shop: no "Deal ends in" countdowns that restart every midnight, no hard-coded "N left at this price"; "Flash deals" reads "Deals".
- Server pages no longer link sprite-sheet placeholders as broken images (193 items now show without a photo there).
- Local dev server now serves `/terms` like Cloudflare (extensionless → `.html`).

**CSP when 2Checkout is integrated** (not added yet, on purpose: least privilege):
- Hosted checkout / buy-links (redirect): nothing to change (`form-action 'self'` only matters if you POST a form to them).
- InLine checkout: add `https://secure.2checkout.com` (and any host 2Checkout's docs list, e.g. `https://*.2checkout.com`,
  `https://secure.avangate.com`) to `script-src`, `frame-src` and `connect-src`; if Apple Pay / Google Pay run inside their frame,
  change `Permissions-Policy` `payment=()` to `payment=(self "https://secure.2checkout.com")`.

## 20 Dec (later) — catalogue made compliant for the 2Checkout application

- `src/compliance.json` lists 306 products kept off the shop by default, each with a team-only reason: global brands that
  need reseller rights or proof of authorised purchase (adidas, Apple, Samsung, Xiaomi, Philips, Casio, Mavi, Nivea …),
  all fragrances (flammable on flights), knife sets, licensed characters, an unbranded console controller, and the same
  categories in the South Africa and India stores. `src/inv.js` merges it into the hidden list; Team Hub → Products shows
  the reason, and "Show" brings any item back (remembered in `meta.inv.shown`), "Hide" puts it away again.
- Old links to a hidden item say "This item is no longer available" instead of opening it.
- 31 names/descriptions reworded to drop health and guarantee claims ("orthopaedic" → comfort/back-support/cushioned,
  "medical-grade", "antibacterial", "guaranteed", "lifetime warranty", "best-selling"). Edited in `public/app.js`
  (the add(...) lines), `src/catalog.json` names and `src/seo.json` descriptions, so a catalogue rebuild keeps them.
- Policies now say some items are held in stock in Istanbul and others are reserved for the order (no "we buy your
  items" wording), and state that the shop does not knowingly sell counterfeit or replica goods.

## Smoothness pass (Dec 2026)
- Card sway on scroll now runs only on computers with a mouse or trackpad; on touch screens it restyled every card on every frame of a swipe.
- Sway, hero parallax and the drifting glows only write a style when the value changes; the hero lookup is cached.
- Header hide-on-scroll runs once per frame (requestAnimationFrame), not on every scroll event.
- The hero film waits while the welcome screen is up.
- Little looping animations (route plane, budget meter, colour orbit, chat bubbles…) pause while their section is off screen (`.offscr`). The route plane moves with `transform` and the budget meter with `clip-path`, so neither forces a layout every frame.
- Photos in the next sections switch from lazy to eager about 1400px before you reach them (first 8 per row; skipped on data saver), so Safari no longer waits until a row is on screen.
- Sections bring their products in as they reach the bottom edge, with a quicker stagger (.46s, 24ms per card).
- Observers are reset on each page change so old pages are released.
- `#main:empty` holds the screen height so the footer never flashes at the top before the page fills; the welcome greeting keeps its space so the logo doesn't jump.
- Welcome screen (pass 2): `pre.js` (in the head) marks `html.inpre` for a first visit, so the first frame is already the welcome screen's dark blue, never the light shop behind it; `intro.js` adds `#intro.go` on the first real frame, and the logo animation is held until then, so a phone busy loading the shop never skips half the animation. The lift is timed from `.go` (at least 1.25 s, at most 1.9 s, plus the hero photo). The plane flies with transform keyframes and the curtain lifts with `transform`, so both stay smooth while the shop loads.
- Startup builds the home page once (boot used to call `render()` and then `route()`, which built it twice), and the sign-in refresh only rebuilds the home page when the account details it shows actually changed.
- Closing a product returns to the page underneath as it was (no rebuild) unless something it shows changed (bag, saved items, sign-in…); opening or closing a product no longer plays the page-change sweep and glow swirl.
- The hero film pauses while a sheet (product, bag) is open; the glows read the page height from a ResizeObserver instead of forcing layout every frame; the card cascade stops measuring at the first card below the screen (measuring all of them forced every hidden section to lay out).
