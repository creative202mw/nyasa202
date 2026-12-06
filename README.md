# Nyasa202

Fashion, home and beauty from Turkey, South Africa and India, collected near you in Malawi and Zimbabwe.

- `public/` — the shop, the legal pages and the team dashboard (`public/team/`). Plain files, no build step.
- `src/` — the Cloudflare Worker: sign-in (Google or email code), orders priced on the server, PayTR payment links and callback, gift bags, returns, find-it requests, and the team API behind Cloudflare Access.
- `test/` — `npm test` runs the server end to end against fakes.
- `tools/dev.mjs` — `npm run dev` runs everything locally with a fake PayTR page.

**Setting it up:** read [SETUP.md](SETUP.md).

Keep this repository private: `src/sources.json` holds team-only supplier links.
