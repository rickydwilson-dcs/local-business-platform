# Analytics Standards

**Version:** 1.0.0
**Last Updated:** 2025-12-05
**Scope:** All sites in local-business-platform

---

## Overview

Analytics in the Local Business Platform follow a privacy-first, GDPR-compliant approach. All tracking requires explicit user consent, and functionality is controlled via feature flags.

## Core Principles

### 1. Consent First

No analytics or tracking until user explicitly consents.

### 2. Feature Flag Controlled

All analytics functionality controlled via environment variables.

### 3. Privacy Compliant

GDPR, PECR, and ICO compliant implementation.

## Feature Flags

### Environment Variables

Every feature flag exists as **two separate variables**, read by different code: a
server-only variant (`proxy.ts`, the analytics API route) and a `NEXT_PUBLIC_` variant
(client components — `Analytics.tsx`, `ConsentManager.tsx`). Setting only one half is a
silent no-op, not an error — see "Build-Time Validation" below. The one exception is
`FEATURE_CONSENT_BANNER` (server): it's never read to gate any real behavior — only
surfaced in the dev-only `AnalyticsDebugPanel` — so the banner's actual on/off switch is
`NEXT_PUBLIC_FEATURE_CONSENT_BANNER` alone, and the two are **not** required to match.

```bash
# Feature Flags — server-side (proxy.ts / analytics API route)
FEATURE_CONSENT_BANNER=true
FEATURE_ANALYTICS_ENABLED=true
FEATURE_GA4_ENABLED=true
FEATURE_SERVER_TRACKING=true         # server-only — no NEXT_PUBLIC_ counterpart
FEATURE_FACEBOOK_PIXEL=false
FEATURE_GOOGLE_ADS=false

# Feature Flags — client-side (Analytics.tsx / ConsentManager.tsx)
NEXT_PUBLIC_FEATURE_CONSENT_BANNER=true
NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED=true
NEXT_PUBLIC_FEATURE_GA4_ENABLED=true
NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL=false
NEXT_PUBLIC_FEATURE_GOOGLE_ADS=false

# Companion values — required once the matching flag above is true
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX   # NEXT_PUBLIC_FEATURE_GA4_ENABLED
GA4_API_SECRET=                              # FEATURE_GA4_ENABLED (server) — not FEATURE_SERVER_TRACKING
NEXT_PUBLIC_FACEBOOK_PIXEL_ID=                # NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL
FACEBOOK_ACCESS_TOKEN=                        # FEATURE_FACEBOOK_PIXEL
NEXT_PUBLIC_GOOGLE_ADS_CUSTOMER_ID=           # NEXT_PUBLIC_FEATURE_GOOGLE_ADS
GOOGLE_ADS_CUSTOMER_ID=                       # FEATURE_GOOGLE_ADS (server)
```

### Build-Time Validation

`validateAnalyticsEnv()` (`packages/core-components/src/lib/analytics/validate-env.ts`)
runs at the top of every site's `next.config.ts` and checks the pairing above: every
server/`NEXT_PUBLIC_` flag pair must agree, and a flag-gated companion value must be set
to a real value rather than a leftover `.env.example` placeholder. It throws in
production builds (failing the Vercel deploy loudly) and only warns in `next dev`, since
local `.env.local` files intentionally carry flags off.

This exists because of a real incident: DCS had `FEATURE_ANALYTICS_ENABLED` and
`FEATURE_GA4_ENABLED` set in Vercel, but their `NEXT_PUBLIC_` counterparts were never
created. Nothing threw, nothing logged an error — GA4 Realtime just stayed empty, and it
took manually inspecting the live build's client bundle to find the gap. The validator
turns that class of misconfiguration into a build failure instead of a silent, hours-long
debugging session. Wired into every site that uses this pattern (`dcs`, `base-template`,
`colossus-scaffolding`, `dch-automotive`, `delta-t-racing-cc`, `dpm-autobody`, `mad-graphics`,
`npracing-v1`, `npracing-v3` — check with `grep -l validateAnalyticsEnv sites/*/next.config.ts`) —
`dj-fox-electrical` and `showcase` don't use analytics/consent at all.

**Only check what the code actually reads.** The first version of this validator paired
`FEATURE_CONSENT_BANNER`/`NEXT_PUBLIC_FEATURE_CONSENT_BANNER` and required `GA4_API_SECRET`
whenever `FEATURE_SERVER_TRACKING` was on — both looked reasonable by naming convention, but
neither matched what the code actually does, and both broke real, correctly-configured
production builds (`colossus-scaffolding`, `npracing-v1`, `npracing-v3`) within an hour of
rollout. Before adding a new pair or companion rule here, grep for where the server-side var
is actually read (`flags.FEATURE_X` in `analytics-route.ts`/`proxy.ts`) — if nothing reads it
to branch on real behavior, it isn't a pair, however parallel the names look.

## Consent Management

### Consent Categories

```typescript
interface ConsentState {
  analytics: boolean; // GA4, performance tracking
  marketing: boolean; // Facebook Pixel, Google Ads
  functional: boolean; // Always true (required)
  timestamp: number;
  version: string; // "1.0"
}
```

The choice is stored in the `analytics_consent` cookie (URL-encoded JSON, 1-year expiry, `path=/`, `SameSite=Lax`, `Secure` in production) and mirrored to `localStorage` under the same key. **The cookie name and JSON shape are a compatibility contract** — the WordPress/WooCommerce port of this behaviour reads the same cookie, so change both together or neither. All reads and writes go through `packages/core-components/src/lib/analytics/consent-storage.ts`, which `ConsentManager` and the DCS fork share.

### Consent Banner Component

```tsx
// packages/core-components/src/components/analytics/ConsentManager.tsx
<ConsentManager
  enabled={process.env.NEXT_PUBLIC_FEATURE_CONSENT_BANNER === "true"}
  config={{ privacyPolicyUrl: "/privacy-policy", cookiePolicyUrl: "/cookie-policy" }}
  reloadOnConsent={false}
/>
```

On first visit (no stored choice, not a policy page) it shows the banner. Once a choice exists it shows a floating cookie icon instead.

### Smart Page Detection

The first-visit **banner** is suppressed on:

- `/privacy-policy`
- `/cookie-policy`

This prevents the banner from blocking access to policy information. Only the banner is suppressed: the reopen control (icon and `open-cookie-settings` listener, below) stays active on these pages, because the cookie policy is exactly where a visitor goes to change their choice. A visitor who arrives on a policy page first sees no banner, and has no stored choice until they visit another page or use the settings control.

### Reopening and Withdrawing Consent

A visitor can change their choice at any time. Three entry points, all ending in the same "Cookie preferences" dialog:

| Entry point                         | How                                                                                                                                                                                                                           |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Floating cookie icon                | Bottom-left, `aria-label="Cookie settings"`, a real `<button>` (keyboard accessible). Rendered once a choice is stored, on every page including policy pages.                                                                 |
| `open-cookie-settings` window event | `window.dispatchEvent(new CustomEvent("open-cookie-settings"))`, or call `openCookieSettings()` from `lib/analytics/consent-storage`.                                                                                         |
| `<CookieSettingsLink>`              | Button for server-rendered pages and footers: `import { CookieSettingsLink } from "@platform/core-components/components/analytics/CookieSettingsLink"`. Used in each site's cookie-policy page under "Managing Your Cookies". |

The dialog is pre-ticked from the stored choice. Saving overwrites the cookie and `localStorage`, fires `consent-updated`, and keeps the focus trap (Escape closes; focus returns to whatever opened it). The DCS fork still lands initial banner focus on its non-interactive heading.

**Withdrawal stops tracking by reloading.** GA4 and the Meta pixel cannot be unloaded once their scripts have run, so when analytics or marketing goes from on to off, `ConsentManager` removes the `_ga*`, `_gid`, `_gat*`, `_gcl_*`, `_fbp` and `_fbc` cookies (on the host and each parent domain) and reloads the page after 150ms. This happens regardless of `reloadOnConsent`, which still only governs the first-time and opt-in cases. After the reload `Analytics` renders none of the scripts. Turning a category on does not reload; the scripts mount in place.

Sites that render a consent banner need no layout change to get the icon, because it lives inside `ConsentManager` / `DcsConsentManager`. A site without a `ConsentManager` in its layout (currently `dch-automotive` and `dj-fox-electrical`) has no reopen control, so its cookie-policy page deliberately does not mention one; migrate the layout first, then add the policy text.

### Site-Specific Presentation Forks

`ConsentManager` is a shared component, but its visual design doesn't have to be. `sites/dcs/components/dcs-consent-manager.tsx` is a presentation-only fork: same consent state machine, storage, `useFocusTrap` hook and event dispatch as the shared component, restyled as a floating card with DCS's own brand colors instead of the shared full-width footer bar. Restyling one site's banner means forking the component into that site's own `components/` directory and swapping the import in its `layout.tsx` — never editing the shared `ConsentManager` for a single site's look, since every other site imports it too. This mirrors the same divergence pattern already used for `Header`/`Footer` (see "Self-contained sites" in root `CLAUDE.md`), just scoped to one component instead of a whole site.

A fork worth copying deliberately: initial keyboard/screen-reader focus goes to a non-interactive heading (`tabIndex={-1}`) inside the dialog, not to Accept or Reject. Parking focus on either button means a stray Enter right after the banner appears — a leftover keypress, a habitual screen-reader gesture — fires a real consent decision with no deliberate choice. Focusing a neutral element still moves focus into the dialog (so screen readers announce it and keyboard users aren't trapped tabbing through content behind the backdrop blur), without arming either action.

## GA4 Integration

### Initialization

```tsx
// components/analytics/Analytics.tsx
const initializeGA4 = useCallback(() => {
  if (!consent.analytics || !gaId) return;

  // Load gtag script
  const script = document.createElement("script");
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    dataLayer.push(arguments);
  };
  gtag("js", new Date());
  gtag("config", gaId, {
    send_page_view: false, // Manual control
  });

  // Fire initial page view after consent
  gtag("event", "page_view", {
    page_title: document.title,
    page_location: window.location.href,
    page_referrer: document.referrer || undefined,
  });
}, [gaId, consent]);
```

### Critical Fix: Single Page Visit Tracking

```tsx
// Problem: Users who accept cookies on first visit weren't tracked
// Solution: Manual page view after consent

useEffect(() => {
  if (consent.analytics) {
    // Fire page view immediately after consent
    gtag("event", "page_view", {
      page_title: document.title,
      page_location: window.location.href,
    });
  }
}, [consent.analytics]);
```

### Event Tracking

```typescript
// lib/analytics/tracking.ts
export function trackEvent(eventName: string, parameters?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, parameters);
  }
}

// Usage
trackEvent("quote_request", {
  service_type: "residential",
  location: "brighton",
  value: 150,
  currency: "GBP",
});
```

### useAnalytics Hook

```typescript
// hooks/useAnalytics.ts
export function useAnalytics() {
  const { consent } = useConsent();

  const trackEvent = useCallback(
    (name: string, params?: Record<string, unknown>) => {
      if (consent.analytics && window.gtag) {
        window.gtag("event", name, params);
      }
    },
    [consent]
  );

  const trackConversion = useCallback(
    (conversionId: string, value: number, currency: string) => {
      if (consent.marketing && window.gtag) {
        window.gtag("event", "conversion", {
          send_to: conversionId,
          value,
          currency,
        });
      }
    },
    [consent]
  );

  return { trackEvent, trackConversion };
}
```

## Meta Pixel

Rendered by `Analytics` only when the visitor has given **marketing** consent, `NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL=true` and `NEXT_PUBLIC_FACEBOOK_PIXEL_ID` is set.

- **Init lives in the injected snippet.** The `facebook-pixel` `<Script>` is inline, and the browser never fires `load` on an inline script, so `next/script`'s `onLoad` never runs for it. Initialisation used to hang off an `onLoad` that set `scriptsLoaded.facebook`; that flag could never become true, so `fbevents.js` loaded but `fbq('init')` and `PageView` never ran (`fbq.getState().pixels` was `0`) and Meta received nothing. The snippet now ends with `fbq('init', <id>)` and `fbq('track', 'PageView')`, as in Meta's own install code. Do not reintroduce an `onLoad`-gated init on an inline script. (GA4 is unaffected: its loader is an external `src`, so its `onLoad` does fire.)
- **CSP.** The pixel needs `*.facebook.net` in `script-src` (`fbevents.js` and `signals/config` load from `connect.facebook.net`) and `*.facebook.com` in `img-src` (the `/tr/` beacon is an image request). See "CSP Notes" in [security.md](./security.md).
- **How to check it.** With consent given, `window.fbq.getState().pixels.length` is `1`, a `facebook.com/tr/?id=<id>&ev=PageView` image request goes out, and no `securitypolicyviolation` event fires. A site whose CSP lacks either host fails silently in the network tab; listen for the violation event instead.

## Google Tags (GA4 and Google Ads)

Both run on `gtag`, so `Analytics` renders one shared bootstrap (`#gtag-init`: defines `dataLayer` and `gtag`, sends `gtag('js')` and the consent defaults) whenever **either** tag is active, and loads `gtag.js` once, for whichever tag is active. The other is configured by id from the same page.

- **Google Ads works on marketing consent alone.** `gtag` used to be defined only inside the GA4 branch, so a visitor who allowed marketing but not analytics got the Ads script and no `gtag`, and `config` was never called. Never define a shared global inside one tag's conditional.
- **Ads tags are addressed as `AW-<id>`**, in the script URL and in `gtag('config', 'AW-<id>')`. Passing the bare id to `config` configures nothing.
- `gtag.js` injects its own extra `gtag/js?...&cx=c` library script when `config` is called for a second id. That is normal and is not a second load by our component.
- **CSP.** Ads needs `*.doubleclick.net` (`script-src`, `connect-src`, `img-src`), `www.google.com` (`connect-src`, `img-src`), and `*.googletagmanager.com` in `img-src` (GTM's own diagnostic pings, which fire intermittently). Observed by listening for `securitypolicyviolation`; conversion events may need further hosts such as `*.googleadservices.com`, which have not been exercised.

## Adding a tracking tag

Every tag follows the same rule, because three tags in a row were silently dead while looking fine (the Meta pixel's script CSP-blocked, then its init hung off an `onLoad` that an inline script never fires, and Google Ads had no `gtag` without analytics consent). **A tag that loads proves nothing: it has to initialise, under its own consent category alone.** Each failure hid the next, so check all of these:

1. **Gate it on exactly one consent category** (`analytics` or `marketing`) and its own feature flag pair (`FEATURE_X` and `NEXT_PUBLIC_FEATURE_X`, registered in `validate-env.ts`).
2. **Initialise it from its own snippet**, or from `onLoad` of a `<Script src=...>`. Never from `onLoad` of an inline (`dangerouslySetInnerHTML`) script: it never fires.
3. **Do not rely on another tag's globals.** If the tag needs something another tag defines (`gtag`, `dataLayer`), move that into a shared bootstrap rendered when _any_ dependent tag is active. Test it with only that tag's consent granted.
4. **Allow its hosts in every site's CSP** (`script-src`, `connect-src`, `img-src`, and `frame-src` if it embeds). Find them empirically, with the tag _initialised_: an uninitialised tag makes no beacons, so a CSP gap can stay hidden until the init is fixed. Listen for `securitypolicyviolation`; the network tab shows nothing for a blocked request.
5. **Register it in two places**, or CI/the e2e run fails: add its flag to `KNOWN_TAG_FLAGS` in `packages/core-components/src/components/analytics/__tests__/tracking-tag-contract.test.ts`, and add one entry to `TAGS` in `sites/base-template/e2e/tracking-tags.spec.ts` (its consent category and an `initialised` check). That spec then tests it under every consent combination, with no CSP violations. Add its flag and id to the spec's run command.
6. **Run that spec** (needs the flags set and network access; it is skipped otherwise, so it will not run in the default CI e2e job). The structural unit test runs everywhere.

## DataLayer Implementation

```typescript
// lib/analytics/dataLayer.ts
export function pushToDataLayer(event: string, data: Record<string, unknown>) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...data,
    timestamp: new Date().toISOString(),
  });
}

// Usage
pushToDataLayer("form_submission", {
  form_name: "contact",
  form_location: "footer",
});
```

## Server-Side Tracking

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  // Check consent
  const consentCookie = request.cookies.get("cookieConsent");
  if (!consentCookie?.value.includes("analytics")) {
    return NextResponse.next();
  }

  // Track page view server-side
  await fetch("https://www.google-analytics.com/mp/collect", {
    method: "POST",
    body: JSON.stringify({
      client_id: getOrCreateClientId(request),
      events: [
        {
          name: "page_view",
          params: {
            page_location: request.url,
            page_title: request.nextUrl.pathname,
          },
        },
      ],
    }),
  });

  return NextResponse.next();
}
```

## Debug Endpoints

```typescript
// app/api/analytics/debug/route.ts
export async function GET() {
  return NextResponse.json({
    featureFlags: {
      consentBanner: process.env.FEATURE_CONSENT_BANNER === "true",
      analyticsEnabled: process.env.FEATURE_ANALYTICS_ENABLED === "true",
      ga4Enabled: process.env.FEATURE_GA4_ENABLED === "true",
    },
    gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ? "configured" : "missing",
  });
}
```

## What NOT to Do

| Anti-Pattern                     | Why It's Wrong   | Correct Approach         |
| -------------------------------- | ---------------- | ------------------------ |
| Loading analytics before consent | GDPR violation   | Consent-first            |
| Hardcoded tracking IDs           | Not configurable | Environment variables    |
| No consent banner                | Legal risk       | ConsentManager component |
| Tracking on policy pages         | UX issue         | Smart page detection     |
| No feature flags                 | All-or-nothing   | Granular control         |

## Implementation Rules

### Required

- ✅ All analytics must respect user consent choices
- ✅ Consent banner must not block policy pages
- ✅ GA4 must fire initial page view after consent acceptance
- ✅ Feature flags must control all analytics functionality
- ✅ GDPR compliance must be maintained at all times

### Forbidden

- ❌ Loading analytics scripts before consent
- ❌ Tracking users without explicit consent
- ❌ Blocking policy pages with consent overlays
- ❌ Hardcoded analytics IDs (use environment variables)
- ❌ Analytics functionality without feature flag controls

## Verification Checklist

Before deploying analytics:

- [ ] Consent banner displays on first visit
- [ ] Banner doesn't show on privacy/cookie policy pages
- [ ] No tracking before consent given
- [ ] GA4 initializes after consent
- [ ] Initial page view fires after consent
- [ ] Feature flags work correctly
- [ ] Privacy policy updated with tracking info
- [ ] Cookie policy lists all cookies
- [ ] Every tag initialises under its own consent category alone and triggers no CSP violation: run `sites/base-template/e2e/tracking-tags.spec.ts` after adding or changing a tag (see "Adding a tracking tag")
- [ ] After accepting, the cookie icon appears bottom-left; it opens the dialog pre-ticked with the stored choice
- [ ] Switching analytics or marketing off reloads the page, and no `googletagmanager` / `fbevents` requests or `_ga*` / `_fbp` cookies remain
- [ ] Run `sites/base-template/e2e/cookie-consent.spec.ts` (see its header for the env vars) after changing consent or `Analytics` code

## Related Standards

- [Security](./security.md) - GDPR compliance and data protection
- [Quality](./quality.md) - Analytics testing

---

**Maintained By:** Digital Consulting Services
