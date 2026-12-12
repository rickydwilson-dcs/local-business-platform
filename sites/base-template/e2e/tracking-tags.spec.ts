import { test, expect, type Page } from '@playwright/test';

/**
 * Tracking tag contract.
 *
 * Every tag the shared <Analytics> component can render is listed once in TAGS.
 * For each consent combination the spec checks, in a real browser, that:
 *   - a tag runs when (and only when) its consent category is granted,
 *   - the tag actually initialises (not merely that its script loaded),
 *   - the browser reports no CSP violations for anything the tags do.
 *
 * It exists because three separate faults looked fine from the outside: the Meta
 * pixel's script was CSP-blocked, then its init hung off an `onLoad` that an inline
 * script never fires, and Google Ads had no `gtag` unless analytics was also allowed.
 * Each one hid the next. A tag that "loads" proves nothing; it has to initialise.
 *
 * ADDING A NEW TAG: add one entry to TAGS (and its feature flag / id to the run
 * command below). Nothing else here changes: every scenario is tested against it
 * automatically. Then see "Adding a tracking tag" in docs/standards/analytics.md.
 *
 * Unlike cookie-consent.spec.ts this does NOT stub the vendor hosts, because a stub
 * hides exactly the CSP failures this guards against, so it needs network access.
 * Run it with:
 *
 *   . <(echo 'export NEXT_PUBLIC_FEATURE_CONSENT_BANNER=true \
 *     NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED=true NEXT_PUBLIC_FEATURE_GA4_ENABLED=true \
 *     NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL=true NEXT_PUBLIC_FEATURE_GOOGLE_ADS=true \
 *     FEATURE_ANALYTICS_ENABLED=true FEATURE_GA4_ENABLED=true FEATURE_FACEBOOK_PIXEL=true \
 *     FEATURE_GOOGLE_ADS=true NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 \
 *     NEXT_PUBLIC_FACEBOOK_PIXEL_ID=1234567890 NEXT_PUBLIC_GOOGLE_ADS_CUSTOMER_ID=1234567890 \
 *     GOOGLE_ADS_CUSTOMER_ID=1234567890')
 *   npx playwright test e2e/tracking-tags.spec.ts --project=chromium
 */

type Category = 'analytics' | 'marketing';

interface TrackingTag {
  name: string;
  /** Consent category that must be granted for this tag to run. */
  category: Category;
  /** True when the tag has really initialised on the page (not just loaded). */
  initialised: (page: Page) => Promise<boolean>;
}

const dataLayerHasConfig = (page: Page, id: string) =>
  page.evaluate(
    (target) =>
      ((window as unknown as { dataLayer?: unknown[] }).dataLayer ?? []).some((entry) => {
        const args = Array.from(entry as ArrayLike<unknown>);
        return args[0] === 'config' && args[1] === target;
      }),
    id
  );

const TAGS: TrackingTag[] = [
  {
    name: 'GA4',
    category: 'analytics',
    initialised: (page) => dataLayerHasConfig(page, process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!),
  },
  {
    name: 'Google Ads',
    category: 'marketing',
    initialised: (page) =>
      dataLayerHasConfig(page, `AW-${process.env.NEXT_PUBLIC_GOOGLE_ADS_CUSTOMER_ID}`),
  },
  {
    name: 'Meta pixel',
    category: 'marketing',
    initialised: (page) =>
      page.evaluate(() => {
        const fbq = (
          window as unknown as {
            fbq?: { getState?: () => { pixels: unknown[] }; queue?: unknown[][] };
          }
        ).fbq;
        if (!fbq) return false;
        // Once fbevents.js has loaded it exposes getState(); before that the stub queues calls.
        if (fbq.getState) return fbq.getState().pixels.length > 0;
        return (fbq.queue ?? []).some((call) => call[0] === 'init');
      }),
  },
];

const SCENARIOS: Array<{ name: string; analytics: boolean; marketing: boolean }> = [
  { name: 'no optional consent', analytics: false, marketing: false },
  { name: 'analytics only', analytics: true, marketing: false },
  { name: 'marketing only', analytics: false, marketing: true },
  { name: 'analytics and marketing', analytics: true, marketing: true },
];

const FLAGS_ON =
  process.env.NEXT_PUBLIC_FEATURE_CONSENT_BANNER === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_GA4_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_GOOGLE_ADS === 'true' &&
  Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) &&
  Boolean(process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID) &&
  Boolean(process.env.NEXT_PUBLIC_GOOGLE_ADS_CUSTOMER_ID);

test.describe('Tracking tags initialise under the right consent', () => {
  test.skip(!FLAGS_ON, 'Consent and tracking feature flags are not enabled for this run');

  for (const scenario of SCENARIOS) {
    test(scenario.name, async ({ page, context, baseURL }) => {
      const consent = {
        analytics: scenario.analytics,
        marketing: scenario.marketing,
        functional: true,
        timestamp: Date.now(),
        version: '1.0',
      };
      await context.addCookies([
        {
          name: 'analytics_consent',
          value: encodeURIComponent(JSON.stringify(consent)),
          url: baseURL!,
        },
      ]);
      await page.addInitScript(() => {
        const w = window as unknown as { __cspViolations: string[] };
        w.__cspViolations = [];
        document.addEventListener('securitypolicyviolation', (e) =>
          w.__cspViolations.push(`${e.violatedDirective} -> ${e.blockedURI.slice(0, 80)}`)
        );
      });
      await page.goto('/');

      for (const tag of TAGS) {
        const shouldRun = scenario[tag.category];
        if (shouldRun) {
          await expect
            .poll(() => tag.initialised(page), {
              message: `${tag.name} should initialise when ${tag.category} consent is granted`,
              timeout: 15000,
            })
            .toBe(true);
        }
      }
      // Give anything that should NOT run time to (wrongly) appear, and tags time to report.
      await page.waitForTimeout(2500);

      for (const tag of TAGS) {
        expect(
          await tag.initialised(page),
          `${tag.name} ${scenario[tag.category] ? 'must' : 'must not'} be initialised (${scenario.name})`
        ).toBe(scenario[tag.category]);
      }

      // GA4 and Ads share one gtag.js element rendered by our component. gtag.js
      // injects its own extra library scripts later (no data-nscript), which is its
      // normal behaviour and not counted here.
      expect(
        await page.locator('script[data-nscript][src*="gtag/js"]').count()
      ).toBeLessThanOrEqual(1);

      const violations = await page.evaluate(
        () => (window as unknown as { __cspViolations: string[] }).__cspViolations
      );
      expect(violations, 'CSP violations while tags ran').toEqual([]);
    });
  }
});
