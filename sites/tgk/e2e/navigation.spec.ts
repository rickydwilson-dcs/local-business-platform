import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should navigate to homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/.+/);
    await expect(page.locator('h1').first()).toBeVisible();
  });

  test('should have working main navigation links', async ({ page }) => {
    await page.goto('/');

    // Check desktop navigation (hidden on mobile)
    const desktopNav = page.locator('nav#site-nav');

    // Services link
    const servicesLink = desktopNav.locator('a[href="/services"]');
    await expect(servicesLink).toBeVisible();
    await servicesLink.click();
    await expect(page).toHaveURL(/.*services/);
    await page.goBack();

    // About link
    const aboutLink = desktopNav.locator('a[href="/about"]');
    await expect(aboutLink).toBeVisible();
    await aboutLink.click();
    await expect(page).toHaveURL(/.*about/);
    await page.goBack();

    // Contact link
    const contactLink = desktopNav.locator('a[href="/contact"]').first();
    await expect(contactLink).toBeVisible();
    await contactLink.click();
    await expect(page).toHaveURL(/.*contact/);
  });

  test('should have working mobile menu', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Target the hamburger button specifically by its aria-label.
    // Note: button[aria-expanded].first() matches the desktop Locations dropdown
    // which is hidden at mobile viewport, so we must be specific.
    const menuButton = page.locator('button.nav-toggle');
    await expect(menuButton).toBeVisible({ timeout: 10000 });

    // Click to open the menu
    await menuButton.click();

    // Verify the menu opened — check the dialog has the open state class.
    // Two "Close menu" buttons exist (hamburger + dialog X), so use the dialog directly.
    // TGK's mobile menu is the same <nav id="site-nav"> that is the desktop nav, toggled with `.open`.
    const mobileMenu = page.locator('nav#site-nav');
    await expect(mobileMenu).toHaveClass(/\bopen\b/, { timeout: 5000 });
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    await mobileMenu.locator('a[href="/services"]').click();
    await expect(page).toHaveURL(/.*services/);
  });

  test('should expand locations dropdown on desktop', async ({ page }) => {
    await page.goto('/');

    // Hover over or click the Locations dropdown (use .first() for strict mode - 2 buttons: desktop + mobile)
    const locationsButton = page.locator('button:has-text("Locations")').first();
    if (await locationsButton.isVisible()) {
      await locationsButton.click();

      // Wait for dropdown to appear
      await page.waitForTimeout(300);

      // Check that location links are visible (use .first() to avoid strict mode)
      const northRegionLink = page.locator('a[href="/locations/lewes"]').first();
      await expect(northRegionLink).toBeVisible();
    }
  });

  test('should have working footer links', async ({ page }) => {
    await page.goto('/');

    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);

    // TGK's footer has no per-service links; check the quote link instead
    const quoteLink = page.locator('footer a[href="/contact"]').first();
    await expect(quoteLink).toBeVisible();
    await quoteLink.click();
    await expect(page).toHaveURL(/.*contact/);
    await page.goBack();

    // Check footer location links
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);

    const mainAreaLink = page.locator('footer a[href="/locations/eastbourne"]').first();
    await expect(mainAreaLink).toBeVisible();
    await mainAreaLink.click();
    await expect(page).toHaveURL(/.*eastbourne/);
  });

  test('should have clickable logo that navigates home', async ({ page, baseURL }) => {
    await page.goto('/services');

    const logoLink = page.locator('a[href="/"]').first();
    await expect(logoLink).toBeVisible();
    await logoLink.click();

    await expect(page).toHaveURL(new RegExp(`^${baseURL}/?$`));
  });

  test('should have working phone link in header', async ({ page }) => {
    await page.goto('/');

    const phoneLink = page.locator('a[href^="tel:"]').first();
    await expect(phoneLink).toBeVisible();
    await expect(phoneLink).toHaveAttribute('href', /tel:/);
  });

  test('should have Get Free Quote CTA button', async ({ page }) => {
    await page.goto('/');

    const ctaButton = page.locator('a:has-text("Get a free quote")').first();
    await expect(ctaButton).toBeVisible();
    await ctaButton.click();

    await expect(page).toHaveURL(/.*contact/);
  });

  test('should navigate through breadcrumbs', async ({ page, baseURL }) => {
    // Navigate to a service page
    await page.goto('/services/banners');

    // Check breadcrumbs exist
    const breadcrumbs = page.locator('nav[aria-label="Breadcrumb"], nav:has(ol)');
    await expect(breadcrumbs).toBeVisible();

    // Click home breadcrumb
    const homeBreadcrumb = breadcrumbs.locator('a[href="/"]');
    if (await homeBreadcrumb.isVisible()) {
      await homeBreadcrumb.click();
      await expect(page).toHaveURL(new RegExp(`^${baseURL}/?$`));
    }
  });

  test('should persist navigation across page loads', async ({ page }) => {
    await page.goto('/');

    // Navigate to Services
    await page.click('a[href="/services"]');
    await expect(page).toHaveURL(/.*services/);

    // Navigate to About
    await page.click('a[href="/about"]');
    await expect(page).toHaveURL(/.*about/);

    // Navigate to Contact
    await page.click('a[href="/contact"]');
    await expect(page).toHaveURL(/.*contact/);

    // Use browser back button
    await page.goBack();
    await expect(page).toHaveURL(/.*about/);

    await page.goBack();
    await expect(page).toHaveURL(/.*services/);
  });
});
