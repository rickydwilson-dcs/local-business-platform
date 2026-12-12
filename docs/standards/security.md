# Security Standards

**Version:** 1.1.0
**Last Updated:** 2025-12-06
**Scope:** All sites in local-business-platform

---

## Overview

Security is critical for protecting customer data and maintaining business reputation. All sites implement rate limiting, secure API routes, XSS prevention, secure IP extraction, and GDPR-compliant data handling.

## Core Principles

### 1. Rate Limiting (Supabase)

All public-facing APIs must be rate limited to prevent abuse.

### 2. No Secrets in Code

All sensitive data via environment variables only.

### 3. GDPR Compliance

User consent required before any data collection or tracking.

### 4. XSS Prevention

All user inputs must be HTML-escaped before rendering in HTML contexts.

### 5. Secure IP Extraction

Client IP addresses must be extracted from trusted headers only, with validation.

## Rate Limiting

### Implementation (Supabase)

Rate limiting uses the `rate_limits` table in Supabase with an atomic RPC function. The implementation lives in `packages/core-components/src/lib/rate-limiter.ts` and is shared across all sites.

```typescript
// Import from core-components
import { checkRateLimit, rateLimitMiddleware } from "@platform/core-components/lib/rate-limiter";

// Direct check (colossus pattern)
const result = await checkRateLimit(ip);
if (!result.allowed) {
  /* return 429 */
}

// Middleware wrapper (base-template/smiths pattern)
const response = await rateLimitMiddleware(ip);
if (response) return response; // 429
```

Fails open if Supabase is unavailable (allows request, logs error).

### Configuration

| Endpoint     | Limit        | Window    |
| ------------ | ------------ | --------- |
| Contact form | 5 requests   | 5 minutes |
| API routes   | 100 requests | 1 minute  |

### API Integration

```typescript
// app/api/contact/route.ts
import { checkRateLimit } from "@/lib/rate-limiter";
import { extractClientIp } from "@/lib/security/ip-utils";

export async function POST(request: Request) {
  // Use secure IP extraction with validation
  const ip = extractClientIp(request);

  const rateLimitResult = await checkRateLimit(ip);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": rateLimitResult.limit.toString(),
          "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
          "X-RateLimit-Reset": rateLimitResult.resetAt.toString(),
        },
      }
    );
  }

  // Process request...
}
```

### Fail-Open Design

Rate limiter allows requests if Redis is unavailable:

```typescript
try {
  const result = await checkRateLimit(ip);
  if (!result.allowed) return rateLimit429Response();
} catch (error) {
  console.error("Rate limit check failed:", error);
  // Fail open - allow request to proceed
}
```

## XSS Prevention

### HTML Escaping Utility

All user inputs rendered in HTML contexts must be escaped:

```typescript
// lib/security/html-escape.ts
const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

export function escapeHtml(text: string): string {
  if (!text) return "";
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] || char);
}

// For objects with string values
export function escapeHtmlObject<T extends Record<string, unknown>>(obj: T): T {
  const result = { ...obj };
  for (const key of Object.keys(result)) {
    if (typeof result[key] === "string") {
      (result as Record<string, unknown>)[key] = escapeHtml(result[key] as string);
    }
  }
  return result;
}
```

### Usage in Email Templates

```typescript
import { escapeHtml } from "@/lib/security/html-escape";

// Always escape user inputs before including in HTML
const safeInputs = {
  name: escapeHtml(name),
  email: escapeHtml(email),
  message: escapeHtml(message),
};

const emailHtml = `
  <p>Name: ${safeInputs.name}</p>
  <p>Email: ${safeInputs.email}</p>
  <p>Message: ${safeInputs.message}</p>
`;
```

## Transactional Email (Resend)

Both contact-form emails are sent by `sendContactEmail()` in
`packages/core-components/src/lib/api/contact-route.ts`, which posts to the Resend REST API with
raw `fetch` rather than the SDK.

### Field names are snake_case, and a wrong one fails silently

The REST API ignores keys it does not recognise. It does not 400, and the response is still
`200 OK` with a message id — so a misspelled field looks exactly like a working one, and the only
way to notice is to receive the mail and inspect the headers. The SDK's camelCase names
(`replyTo`) are **not** what the REST endpoint takes; it documents `reply_to`.

This bit in September 2026: the factory had been sending `replyTo`, so no `Reply-To` header was
ever set on the business notification and replying to an enquiry went to the `from` address
(`RESEND_FROM_EMAIL`, an unattended noreply mailbox) instead of to the enquirer.

Both emails now set it explicitly:

| Email                 | `to`                        | `reply_to`                  |
| --------------------- | --------------------------- | --------------------------- |
| Business notification | the site's `BUSINESS_EMAIL` | the enquirer's address      |
| Customer confirmation | the enquirer's address      | the site's `BUSINESS_EMAIL` |

Check any new field against [Resend's Send Email reference](https://resend.com/docs/api-reference/emails/send-email)
before adding it, and assert the outbound payload in a test — `sites/dcs/test/contact-email-branding.test.ts`
stubs only `https://api.resend.com/emails` and inspects the exact JSON the real route handler emits.

### Branding is per-site, resolved to hex at call time

Email clients cannot read the site's CSS custom properties, so the template takes a `themeColors`
object and interpolates literal hex. Each site's `app/api/contact/route.ts` supplies it. That file
is the branding hook — pointing it at the wrong token group ships off-brand mail with nothing to
indicate a problem, which is what happened on DCS, where `colors.brand.*` still holds the pre-r9
solaris palette used by the inner routes.

### Spam tagging is opt-in, and tags rather than blocks

`packages/core-components/src/lib/api/spam-score.ts` scores a submission and
`createContactHandler` uses the verdict for one thing only: prefixing the business
notification's subject with `[SPAM?]`. It cannot reject a submission. A flagged message is
delivered in full, keeps its `reply_to`, still produces a customer confirmation, and still
returns success to the visitor.

That is a security-relevant choice, not a stylistic one. Contact forms are a lead channel; a
filter that silently discards a false positive loses a customer with no trace and no error. The
error weighting is encoded in the tests — a genuine enquiry scoring above threshold fails the
suite outright, whereas a missed spam is reported with its score. **The correct response to a
missed spam is to add a signal, never to lower the threshold**, because lowering it trades a
visible miss for an invisible false positive.

A site opts in by passing `spamTagging` to the factory. Sites that do not are unaffected, which is
asserted directly in `contact-route-spam-optin.test.ts` with a message that scores well above
threshold. DCS is currently the only site opted in.

Layering is baseline → preset keyed on the site's `businessType` → per-site delta, so the shared
list grows from observed traffic while each site's own config stays near-empty.

### Bot defence: Turnstile and the junk-content drop

Spam _tagging_ (above) labels pitches; it does nothing about volume, and it scores grammar, so it cannot see the other kind of spam. The October 2026 Colossus wave (26 submissions in three days, via a shared Resend account) was machine-generated gibberish: random-letter name and subject, a ten-digit number as the message, default dropdown values, several source IPs that look like Tor exits. It scored zero on every grammar signal. Each submission also fired a confirmation email to a random third-party address, i.e. the site's sending domain was being used as a relay. Two layers stop it at the handler, with nothing asked of the client:

- **Junk-content drop** (`isJunkMessage`, `lib/api/turnstile.ts`): a message containing no letters is answered with a normal `200 success` but sends nothing, so the bot learns nothing and no confirmation goes out. Needs no keys, active on every site using `createContactHandler`.
- **Cloudflare Turnstile**: enforced when `TURNSTILE_SECRET_KEY` is set. The browser widget (`components/ui/contact-form/turnstile-widget.tsx`, rendered when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set) supplies a token the handler verifies against Cloudflare's `siteverify` before sending anything. A missing or rejected token is a `403`. It fails **open** only when Cloudflare is unreachable or the secret itself is invalid (our misconfiguration must not lock customers out). Managed vs invisible mode is a setting on the widget in the Cloudflare dashboard.

**Enabling it for a site is per-site, in this order — never set the secret first.** (1) Create a widget in Cloudflare for the site's domains. (2) Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in that site's Vercel project, then redeploy (the site key is inlined at build). The reverse order, or a secret on a site whose form does not render the widget, rejects every real enquiry. Sites on the shared `ContactForm` (base-template, colossus-scaffolding, dpm-autobody, mad-graphics) and the four with their own form (dcs, dch-automotive, delta-t-racing-cc, npracing-v1) all render the widget; dj-fox-electrical and npracing-v3 have a contact route but no form component in the repo, so check how they are submitted before enabling. Each site's CSP already allows `https://challenges.cloudflare.com` in `script-src`, `connect-src` and `frame-src`. Cloudflare publishes dummy keys for local testing (docs: Turnstile → Testing); never use them in production. Covered by `packages/core-components/src/lib/__tests__/contact-route-turnstile.test.ts`.

### The corpus contains personal data and must stay anonymised

`packages/core-components/src/lib/__tests__/fixtures/contact-submissions.ts` is calibrated against
real submissions, because hand-authored spam fixtures only encode the author's assumptions about
what spam looks like — and those assumptions are what needs testing. Two of the rules exist
because a real fixture contradicted the first draft.

Those submissions came from members of the public writing to a client's business. Names, email
addresses, phone numbers and street addresses are personal data and **must not be committed**.
Each fixture keeps only the three fields the scorer reads (`email`, `phone`, `message`), with
names replaced in the body as well as the field, addresses replaced with `@example.com` preserving
only the signal-bearing local-part token, phone numbers replaced with same-shape fakes, and street
names replaced. Subjects are omitted entirely — one carried a full residential address, and the
scorer does not read subjects.

New fixtures are harvested from the Resend API (`GET /emails`, then `GET /emails/{id}` for the
body) and anonymised the same way before being committed. Never paste a raw submission in.

## Secure IP Extraction

### IP Extraction Utility

Extract client IP from trusted proxy headers with validation:

```typescript
// lib/security/ip-utils.ts
export function extractClientIp(request: Request): string {
  // Priority 1: Vercel's x-real-ip (trusted proxy)
  const realIp = request.headers.get("x-real-ip");
  if (realIp && isValidIp(realIp)) return realIp.trim();

  // Priority 2: Cloudflare's cf-connecting-ip (trusted proxy)
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp && isValidIp(cfIp)) return cfIp.trim();

  // Priority 3: x-forwarded-for (first IP only, validated)
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const firstIp = xff.split(",")[0].trim();
    if (isValidIp(firstIp)) return firstIp;
  }

  return "unknown";
}

export function isValidIp(ip: string): boolean {
  // Validates IPv4 and IPv6 formats
  // ...see full implementation in lib/security/ip-utils.ts
}
```

### Header Trust Priority

| Priority | Header             | Source     | Trust Level |
| -------- | ------------------ | ---------- | ----------- |
| 1        | x-real-ip          | Vercel     | High        |
| 2        | cf-connecting-ip   | Cloudflare | High        |
| 3        | x-forwarded-for[0] | Any proxy  | Medium      |
| Fallback | (none)             | -          | "unknown"   |

### Why This Matters

- **x-forwarded-for can be spoofed** by attackers adding fake headers
- **Trusted proxies** (Vercel, Cloudflare) set headers from actual connection
- **Always validate** IP format before using for rate limiting
- **Never trust** user-controlled headers without validation

## Environment Variables

### Required Secrets

```bash
# Rate Limiting (Supabase)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# Email (Resend)
RESEND_API_KEY=re_your_api_key_here
# Required — falls back to Resend's sandbox domain (noreply@resend.dev) when unset,
# which silently restricts delivery to the Resend account's own email regardless of
# recipient. Must be an address on a domain verified at resend.com/domains.
RESEND_FROM_EMAIL=noreply@your-domain.com

# Analytics (Public - safe to expose)
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NEXT_PUBLIC_R2_PUBLIC_URL=https://pub-xxx.r2.dev
```

### Security Rules

- ✅ All secrets in environment variables
- ✅ `.env.local` in `.gitignore`
- ✅ Vercel Dashboard for production secrets
- ❌ NO secrets committed to Git
- ❌ NO secrets in client-side code (except NEXT*PUBLIC*\*)

## API Security

### Input Validation

```typescript
import { z } from "zod";

const ContactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().min(10).max(2000),
});

export async function POST(request: Request) {
  const body = await request.json();
  const result = ContactSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Invalid input", details: result.error.issues },
      { status: 400 }
    );
  }

  // Safe to use result.data
}
```

### CORS Configuration

```typescript
// next.config.ts
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: 'https://yourdomain.com' },
        { key: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
      ],
    },
  ];
}
```

### Security Headers

All sites must include these security headers in `next.config.ts`:

```typescript
// next.config.ts
async headers() {
  // Next.js dev mode requires unsafe-eval for webpack HMR; production omits it
  const unsafeEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const scriptSrc = `'self' 'unsafe-inline'${unsafeEval} *.googletagmanager.com *.google-analytics.com *.facebook.com *.facebook.net vercel.live *.vercel.live`;

  return [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Content-Security-Policy",
          value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: *.r2.dev *.facebook.com; connect-src 'self' *.google-analytics.com *.facebook.com vercel.live *.vercel.live; frame-src vercel.live *.vercel.live; frame-ancestors 'none';`,
        },
        // HSTS - enforce HTTPS for 1 year
        {
          key: "Strict-Transport-Security",
          value: "max-age=31536000; includeSubDomains; preload",
        },
        // Prevent resources from being loaded by other origins
        {
          key: "Cross-Origin-Resource-Policy",
          value: "same-origin",
        },
        // Restrict browser features that aren't needed
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
      ],
    },
  ];
}
```

### Required Security Headers

| Header                       | Value                                   | Purpose                        |
| ---------------------------- | --------------------------------------- | ------------------------------ |
| X-Frame-Options              | DENY                                    | Prevent clickjacking           |
| X-Content-Type-Options       | nosniff                                 | Prevent MIME sniffing          |
| Referrer-Policy              | strict-origin-when-cross-origin         | Control referrer information   |
| Content-Security-Policy      | (see above)                             | Prevent XSS, injection attacks |
| Strict-Transport-Security    | max-age=31536000; includeSubDomains     | Enforce HTTPS                  |
| Cross-Origin-Resource-Policy | same-origin                             | Prevent cross-origin embedding |
| Permissions-Policy           | camera=(), microphone=(), geolocation() | Restrict browser features      |

### CSP Notes

- **unsafe-inline for scripts**: Required for Next.js hydration
- **unsafe-eval dev-only**: Production omits it (security risk), but `next dev`'s webpack HMR/React Refresh runtime evaluates code as strings and throws (breaking all client-side interactivity) without it — gate it behind `process.env.NODE_ENV === "development"` rather than dropping it everywhere. Every site's `next.config.ts` follows this pattern as of August 2026; a hardcoded all-environments CSP silently breaks every button/form in `next dev` while looking fine in a production build.
- **frame-ancestors 'none'**: Prevents embedding in iframes
- **media-src for `<video>`/`<audio>` tags**: Not covered by `img-src` — an R2-hosted video with no `media-src` directive falls back to `default-src 'self'` and is silently blocked (the page renders fine, the video just never loads, no console-visible CSP error until you check). Add `media-src 'self' *.r2.dev` (or the relevant host) the first time a site serves video/audio from R2, matching the existing `img-src *.r2.dev` pattern. See `sites/npracing-v1/next.config.ts` for the reference implementation.
- **`*.google-analytics.com` alone doesn't cover live GA4/Google Ads traffic**: GA4's actual collect requests go to a _regional_ subdomain (`region1.analytics.google.com`, not `www.google-analytics.com`), and once Google Ads signals are involved, `stats.g.doubleclick.net` (conversion-linking) and `www.google.co.uk/ads/ga-audiences` (remarketing pixel) get hit too. A CSP allowing only `*.google-analytics.com` blocks all three, and it's easy to miss in review since the page still renders fine — this only shows up as CSP violation entries in the live browser console once GA4 is actually configured and firing (see the "Site-Specific Presentation Forks" note in `docs/standards/analytics.md` for how DCS's env vars got to that point). Cover the full set: `connect-src` needs `*.analytics.google.com *.g.doubleclick.net` alongside `*.google-analytics.com`; `img-src` needs `www.google.co.uk`. See `sites/dcs/next.config.ts` for the reference implementation.
- **`frame-src` has no default YouTube allowance**: `base-template`'s CSP (inherited by every site copied from it) only allows `vercel.live *.vercel.live` in `frame-src`. The first `<iframe>` embedding a YouTube video — professional or amateur credit — is silently dropped with no visible error; the page renders fine with an empty box where the player should be, same failure shape as the `media-src` gap above. Add `https://www.youtube-nocookie.com` (preferred over `youtube.com`/`youtu.be` for the privacy-enhanced embed domain) to `frame-src` the first time a site embeds a video by iframe rather than serving it directly from R2. See `sites/dpm-autobody/next.config.ts` and its `components/pages/build-detail-page.tsx`'s `BuildVideoSection` for the reference implementation, added September 2026.
- **A remote image domain needs allow-listing in _two separate places_, not one — CSP `img-src` and `next/image`'s own `images.remotePatterns`.** They fail differently, so fixing one looks like a fix until the second one bites: a domain missing from CSP `img-src` is silently dropped (empty box, no console error, same shape as every other CSP gap on this page); a domain missing from `remotePatterns` throws a loud build/runtime error ("Invalid src prop... hostname is not configured under images in your next.config.js"). Hit both in sequence adding YouTube thumbnail cards (`i.ytimg.com`) to `sites/dpm-autobody`'s build-page video-link cards, September 2026 — fixing the CSP error first, then the `next/image` config second. Add the host to both when a new remote image domain is introduced, not just whichever one errors first.
- **The Meta pixel needs three hosts, and `*.facebook.com` only covers two of them.** `fbevents.js` and its `signals/config` script load from `connect.facebook.net`, so `script-src` needs `*.facebook.net`; the `https://www.facebook.com/tr/` beacon is an `<img>` request, so `img-src` needs `*.facebook.com`; `connect-src` already had `*.facebook.com`. With only `*.facebook.com` in `script-src`, the browser refuses `fbevents.js` before any request leaves, so nothing appears in the network tab or a request interceptor — only a `script-src-elem` violation in the console. The missing `img-src` stayed hidden behind that: it only surfaced once the pixel was initialised, when the beacon was blocked in turn. Verified in Chromium by listening for `securitypolicyviolation` events with the pixel initialised: none after the fix. Added to the nine sites that render `Analytics` (base-template, colossus-scaffolding, dcs, delta-t-racing-cc, dpm-autobody, mad-graphics, npracing-v1, npracing-v3, tgk); `dch-automotive` and `dj-fox-electrical` render no pixel and were left alone, so add both when they gain the consent/analytics layout. The pixel also has to be initialised for any of this to matter: see "Meta Pixel" in [analytics.md](./analytics.md).
- **Google Ads needs `*.doubleclick.net`, `www.google.com` and `*.googletagmanager.com`, in more than one directive.** Observed with the tag initialised: `script-src` `*.doubleclick.net` (the `viewthroughconversion` script); `connect-src` and `img-src` `www.google.com` and `*.doubleclick.net` (`/ccm/collect`, `/rmkt/collect`); and `img-src` `*.googletagmanager.com`, for GTM's own diagnostic pings (`/a?`, `/td?`), which fire only intermittently, so a single clean browser run does not prove the CSP is complete. Run `e2e/tracking-tags.spec.ts` repeatedly rather than once. Conversion events may need hosts not yet seen (e.g. `*.googleadservices.com`). See "Adding a tracking tag" in [analytics.md](./analytics.md).

## GDPR Compliance

### Consent Requirements

- ✅ Explicit consent before any tracking
- ✅ Consent banner on first visit
- ✅ Easy consent withdrawal
- ✅ Data portability on request
- ✅ Privacy policy accessible

### Consent Categories

```typescript
interface ConsentState {
  essential: boolean; // Always true (required for site function)
  analytics: boolean; // Google Analytics, performance tracking
  marketing: boolean; // Facebook Pixel, Google Ads
}
```

### Cookie Policy

| Cookie  | Type      | Duration | Purpose                   |
| ------- | --------- | -------- | ------------------------- |
| consent | Essential | 1 year   | Store consent preferences |
| \_ga    | Analytics | 2 years  | Google Analytics tracking |
| \_gid   | Analytics | 24 hours | GA session tracking       |

## What NOT to Do

| Anti-Pattern                | Why It's Wrong     | Correct Approach       |
| --------------------------- | ------------------ | ---------------------- |
| API keys in code            | Security breach    | Environment variables  |
| No rate limiting            | DDoS vulnerability | Supabase rate limiting |
| No input validation         | Injection attacks  | Zod schema validation  |
| Tracking without consent    | GDPR violation     | Consent-first approach |
| Storing passwords plaintext | Data breach risk   | Never store passwords  |

## Security Checklist

Before deploying any site:

- [ ] Rate limiting configured on all public APIs
- [ ] All secrets in environment variables
- [ ] Input validation on all API routes
- [ ] CORS properly configured
- [ ] All security headers set (CSP, HSTS, CORP, etc.)
- [ ] HTML escaping on all user inputs in email templates
- [ ] Secure IP extraction using `extractClientIp()` utility
- [ ] Consent validation using Zod schema
- [ ] Consent banner functional
- [ ] Privacy policy page exists
- [ ] Cookie policy documented
- [ ] `.env.local` in `.gitignore`
- [ ] Vercel secrets configured
- [ ] `pnpm audit` shows 0 vulnerabilities

## Related Standards

- [Analytics](./analytics.md) - Consent management and tracking
- [Quality](./quality.md) - Security testing in CI

---

**Maintained By:** Digital Consulting Services
