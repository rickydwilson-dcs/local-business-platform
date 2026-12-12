/**
 * Consent storage helpers shared by ConsentManager and site-level forks.
 *
 * The cookie name, JSON shape and 1-year expiry are a compatibility contract:
 * the WordPress/WooCommerce port of this behaviour reads the same
 * `analytics_consent` cookie, so do not change them without changing both.
 */

import type { ConsentState } from "./types";

export const CONSENT_COOKIE_NAME = "analytics_consent";
export const CONSENT_VERSION = "1.0";

/** Dispatch this on `window` (or call openCookieSettings) to reopen the preferences dialog. */
export const OPEN_COOKIE_SETTINGS_EVENT = "open-cookie-settings";

/** Cookies set by GA4, Google Ads and the Meta pixel. Matched by name prefix. */
const TRACKING_COOKIE_PATTERN = /^(_ga|_gid|_gat|_gcl_|_fbp|_fbc)/;

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = `; ${document.cookie}`.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift() || null;
  }
  return null;
}

/** Read the stored choice: cookie first, localStorage as fallback. Null if none. */
export function readStoredConsent(): ConsentState | null {
  try {
    if (typeof document === "undefined") return null;
    const cookieConsent = getCookie(CONSENT_COOKIE_NAME);
    if (cookieConsent) {
      return JSON.parse(decodeURIComponent(cookieConsent));
    }
    const localConsent = localStorage.getItem(CONSENT_COOKIE_NAME);
    if (localConsent) {
      return JSON.parse(localConsent);
    }
  } catch (error) {
    console.error("Error loading consent from storage:", error);
  }
  return null;
}

/** Write the choice to the cookie (1 year) and localStorage, overwriting any previous value. */
export function writeStoredConsent(consent: ConsentState): void {
  try {
    if (typeof document === "undefined") return;
    const consentString = JSON.stringify(consent);
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);

    document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(consentString)}; expires=${expiryDate.toUTCString()}; path=/; SameSite=Lax${process.env.NODE_ENV === "production" ? "; Secure" : ""}`;
    localStorage.setItem(CONSENT_COOKIE_NAME, consentString);
  } catch (error) {
    console.error("Error saving consent to storage:", error);
  }
}

/** Ask the mounted consent manager to open the preferences dialog. */
export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}

/** True when a category that was previously allowed is now switched off. */
export function consentWasWithdrawn(
  previous: ConsentState | null,
  next: Pick<ConsentState, "analytics" | "marketing">
): boolean {
  if (!previous) return false;
  return (previous.analytics && !next.analytics) || (previous.marketing && !next.marketing);
}

/**
 * Delete first-party tracking cookies. GA sets its cookies on the registrable
 * domain, so try the host and every parent domain; the browser silently
 * ignores attempts on public suffixes such as `.co.uk`.
 */
export function clearTrackingCookies(): void {
  if (typeof document === "undefined") return;

  const names = document.cookie
    .split("; ")
    .map((pair) => pair.split("=")[0])
    .filter((name) => TRACKING_COOKIE_PATTERN.test(name));
  if (names.length === 0) return;

  const labels = window.location.hostname.split(".");
  const domains: Array<string | null> = [null, window.location.hostname];
  for (let i = 0; i < labels.length - 1; i++) {
    domains.push(`.${labels.slice(i).join(".")}`);
  }

  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}
