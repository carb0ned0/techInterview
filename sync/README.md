# Sync server

A tiny Cloudflare Worker that stores each learner's **encrypted** progress, so the course can sync across devices with a sync code (no accounts).

The browser encrypts everything before upload (AES-256-GCM, key derived from the sync code with PBKDF2). This server only sees:

- an **id**: SHA-256 of the code, 64 hex characters, and
- an **unreadable blob** of at most 1 MB.

It can't read anyone's progress, and it can't recover a lost code.

## API

| Request | Result |
|---|---|
| `GET /v1/:id` | `200` with the blob and an `X-Version` header, or `404` |
| `PUT /v1/:id` with header `If-Match: <version>` (`0` to create) | `200 {"version": "..."}`, or `409` if another device wrote first (the app then pulls, merges and retries) |
| `DELETE /v1/:id` | `200`, or `404` |

Only the sites in `ALLOWED_ORIGINS` (plus `localhost` for testing) may call it from a browser.

## Deploy (about 5 minutes, free)

You need a free Cloudflare account and Node.js.

```bash
cd sync
npx wrangler login                     # opens the browser to sign in to Cloudflare
npx wrangler d1 create tic-sync        # prints a database_id: paste it into wrangler.toml
npx wrangler d1 execute tic-sync --remote --file schema.sql
npx wrangler deploy                    # prints https://tic-sync.<your-name>.workers.dev
```

Then put that address in `js/sync.js`:

```js
const SYNC_URL = "https://tic-sync.<your-name>.workers.dev";
```

and push. If you host the course somewhere other than `https://carb0ned0.github.io`, change `ALLOWED_ORIGINS` in `wrangler.toml` and run `npx wrangler deploy` again.

Check it: `curl https://tic-sync.<your-name>.workers.dev/` answers `{"ok":true,...}`.

## Free-plan limits (Cloudflare, December 2026)

- Workers: 100,000 requests a day.
- D1: 5 million rows read and 100,000 rows written a day, 5 GB stored.

Each sync is one read, plus one write only when something changed, so a learner uses a few dozen requests a day. If you ever hit the limits, the app keeps working offline and syncs again the next day.

**Optional hardening:** in the Cloudflare dashboard, add a rate-limiting rule for the Worker's route (the free plan includes one), for example 60 requests a minute per IP, so nobody can fill the database with junk.

## Test

`node tests/sync.js` (from the repository root) runs this Worker against an in-memory database, with two simulated devices.
