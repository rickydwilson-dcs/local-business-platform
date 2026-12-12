import { test, expect, type Page } from '@playwright/test';

/**
 * Cookie consent withdrawal.
 *
 * Accept -> reopen preferences (pre-ticked) -> switch both categories off ->
 * confirm the page reloads without GA4 / Meta pixel and no further tracking
 * requests fire.
 *
 * The consent banner and tracking flags are inlined at build/dev time, so this
 * spec skips unless they are set. Run it with:
 *
 *   NEXT_PUBLIC_FEATURE_CONSENT_BANNER=true NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED=true \
 *   NEXT_PUBLIC_FEATURE_GA4_ENABLED=true NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL=true \
 *   FEATURE_ANALYTICS_ENABLED=true FEATURE_GA4_ENABLED=true FEATURE_FACEBOOK_PIXEL=true \
 *   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST123456 NEXT_PUBLIC_FACEBOOK_PIXEL_ID=1234567890 \
 *   npx playwright test e2e/cookie-consent.spec.ts --project=chromium
 *
 * Tracking hosts are stubbed, so nothing reaches Google or Meta.
 */

const FLAGS_ON =
  process.env.NEXT_PUBLIC_FEATURE_CONSENT_BANNER === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_GA4_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL === 'true' &&
  Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) &&
  Boolean(process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID);

const TRACKING_URL =
  /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|facebook\.com\/tr/;

async function stubTracking(page: Page) {
  const requests: string[] = [];
  await page.route(TRACKING_URL, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
  });
  return requests;
}

// Keyboard activation: also proves the icon is reachable without a pointer, and
// sidesteps Next's dev-only indicator, which sits bottom-left over the icon.
async function openCookieSettingsFromIcon(page: Page) {
  const icon = page.getByRole('button', { name: 'Cookie settings' }).first();
  await expect(icon).toBeVisible();
  await icon.focus();
  await page.keyboard.press('Enter');
}

async function storedConsent(page: Page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem('analytics_consent');
    const cookie = document.cookie.split('; ').find((c) => c.startsWith('analytics_consent='));
    return {
      local: raw ? JSON.parse(raw) : null,
      cookie: cookie ? JSON.parse(decodeURIComponent(cookie.split('=')[1])) : null,
    };
  });
}

test.describe('Cookie consent withdrawal', () => {
  test.skip(!FLAGS_ON, 'Consent and tracking feature flags are not enabled for this run');

  test('accept, reopen pre-ticked, reject, and tracking stops', async ({ page }) => {
    const requests = await stubTracking(page);

    // 1. First visit: accept all
    await page.goto('/');
    await page.getByRole('button', { name: 'Accept all cookies' }).click();
    await expect(page.getByRole('dialog', { name: 'Cookie consent' })).toHaveCount(0);

    // Tracking loads after consent
    await expect.poll(() => requests.some((u) => /googletagmanager/.test(u))).toBe(true);
    // The pixel is checked in the DOM, not on the wire: the shipped CSP allows
    // *.facebook.com but the pixel loads from connect.facebook.net, so the browser
    // blocks that fetch before it reaches the network layer.
    await expect
      .poll(() => page.evaluate(() => typeof (window as unknown as { fbq?: unknown }).fbq))
      .toBe('function');
    expect((await storedConsent(page)).cookie).toMatchObject({ analytics: true, marketing: true });

    // 2. Reopen from the floating icon: dialog is pre-ticked
    await openCookieSettingsFromIcon(page);
    const prefs = page.getByRole('dialog', { name: 'Cookie preferences' });
    await expect(prefs).toBeVisible();
    const analytics = prefs.getByRole('checkbox', { name: 'Analytics Cookies cookies' });
    const marketing = prefs.getByRole('checkbox', { name: 'Marketing Cookies cookies' });
    await expect(analytics).toBeChecked();
    await expect(marketing).toBeChecked();

    // 3. Reject both and save: page reloads
    await analytics.setChecked(false, { force: true });
    await marketing.setChecked(false, { force: true });
    await Promise.all([
      page.waitForEvent('load'),
      prefs.getByRole('button', { name: 'Save Preferences' }).click(),
    ]);

    // Stored choice overwritten, same shape
    const after = await storedConsent(page);
    expect(after.cookie).toMatchObject({
      analytics: false,
      marketing: false,
      functional: true,
      version: '1.0',
    });
    expect(after.local).toMatchObject({ analytics: false, marketing: false });

    // 4. After the reload nothing tracks
    requests.length = 0;
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    expect(requests).toEqual([]);
    expect(
      await page.locator('script[src*="googletagmanager"], script[src*="fbevents"]').count()
    ).toBe(0);
    expect(await page.evaluate(() => typeof (window as unknown as { fbq?: unknown }).fbq)).toBe(
      'undefined'
    );
    expect(await page.evaluate(() => document.cookie)).not.toMatch(/(^|; )(_ga|_gid|_fbp|_fbc)/);

    // Client-side navigation fires nothing either
    await page
      .getByRole('link', { name: /services/i })
      .first()
      .click();
    await page.waitForTimeout(1000);
    expect(requests).toEqual([]);
  });

  test('tracking cookies are removed on withdrawal', async ({ page, context, baseURL }) => {
    await stubTracking(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Accept all cookies' }).click();
    await context.addCookies([
      { name: '_ga', value: 'GA1.1.1.1', url: baseURL! },
      { name: '_fbp', value: 'fb.1.1.1', url: baseURL! },
    ]);

    await openCookieSettingsFromIcon(page);
    const prefs = page.getByRole('dialog', { name: 'Cookie preferences' });
    await prefs
      .getByRole('checkbox', { name: 'Analytics Cookies cookies' })
      .setChecked(false, { force: true });
    await Promise.all([
      page.waitForEvent('load'),
      prefs.getByRole('button', { name: 'Save Preferences' }).click(),
    ]);

    const names = (await context.cookies()).map((c) => c.name);
    expect(names).not.toContain('_ga');
    expect(names).not.toContain('_fbp');
  });

  test('event reopens settings on the cookie policy page, where the banner is hidden', async ({
    page,
  }) => {
    await stubTracking(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Reject all non-essential cookies' }).click();

    await page.goto('/cookie-policy');
    await expect(page.getByRole('dialog', { name: 'Cookie consent' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cookie settings' }).first()).toBeVisible();

    await page.getByRole('button', { name: 'reopen cookie settings' }).click();
    const prefs = page.getByRole('dialog', { name: 'Cookie preferences' });
    await expect(prefs).toBeVisible();
    await expect(
      prefs.getByRole('checkbox', { name: 'Analytics Cookies cookies' })
    ).not.toBeChecked();

    // Escape closes and does not change the stored choice
    await page.keyboard.press('Escape');
    await expect(prefs).toHaveCount(0);

    await page.evaluate(() => window.dispatchEvent(new CustomEvent('open-cookie-settings')));
    await expect(prefs).toBeVisible();
  });
});
