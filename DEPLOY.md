# Deploying to Vercel (`hello2forever.vatsalyaaa.me`)

The app is a Next.js server app (SSR + `/api` routes + firebase-admin), so it
runs on Vercel's free tier — no billing required. DNS is on Cloudflare.

## 1. Connect the repo to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. **Import** `VatsalyaBhadaurya/Hello2Forever`.
3. Framework preset: **Next.js** (auto-detected). Leave build/output defaults.
4. Don't deploy yet — add the environment variables first (next step), then
   deploy. (If you deploy first, just redeploy after adding them.)

## 2. Environment variables (Project → Settings → Environment Variables)

Add these for **Production** (and Preview, if you want preview builds to work).
Values are in your local `.env.local`.

Public (client) — safe to expose:

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
```

Server (secret) — gates the protected paper:

```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
```

- For `FIREBASE_PRIVATE_KEY`, paste the **entire** key including
  `-----BEGIN PRIVATE KEY-----` … `-----END PRIVATE KEY-----`. Pasting it with
  real line breaks is fine — the code handles both real newlines and `\n`.
- **Do not** set `ALLOW_UNAUTH_PAPER` (it must stay unset/false in production).

Then **Deploy**.

## 3. Add the custom domain (Vercel → Settings → Domains)

1. Add `hello2forever.vatsalyaaa.me`.
2. Vercel shows a **CNAME target** (usually `cname.vercel-dns.com`).

## 4. Cloudflare DNS

In the Cloudflare dashboard for `vatsalyaaa.me` → **DNS** → add a record:

| Type  | Name           | Target                 | Proxy        |
|-------|----------------|------------------------|--------------|
| CNAME | `hello2forever`| `cname.vercel-dns.com` | **DNS only** |

- Set the proxy to **DNS only (grey cloud)** so Vercel can issue the TLS
  certificate. You can switch to proxied later if desired, but grey-cloud is the
  reliable default with Vercel.
- Wait for Vercel to show the domain as **Valid / certificate issued** (minutes).

## 5. Authorize the domain in Firebase

So Google sign-in works on the live site:

1. Firebase console → **Authentication → Settings → Authorized domains**.
2. Add `hello2forever.vatsalyaaa.me` (and your `*.vercel.app` preview domain if
   you use previews).

## 6. Verify

- Visit `https://hello2forever.vatsalyaaa.me`.
- Sign in with Google.
- Open **Paper** → the watermarked reader should render.
- Open **Test your forever** → sliders work offline; chat analysis works signed
  in.

## Notes

- Every push to `main` auto-deploys (Vercel ↔ GitHub).
- `outputFileTracingIncludes` in `next.config.ts` bundles the paper PDF into the
  `/api/paper` function so it exists at runtime on Vercel.
