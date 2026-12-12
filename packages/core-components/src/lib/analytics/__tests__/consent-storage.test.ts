import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  consentWasWithdrawn,
  clearTrackingCookies,
  readStoredConsent,
  writeStoredConsent,
  OPEN_COOKIE_SETTINGS_EVENT,
  openCookieSettings,
} from "../consent-storage";
import type { ConsentState } from "../types";

const consent = (analytics: boolean, marketing: boolean): ConsentState => ({
  analytics,
  marketing,
  functional: true,
  timestamp: 1,
  version: "1.0",
});

describe("consentWasWithdrawn", () => {
  it("is false on first choice", () => {
    expect(consentWasWithdrawn(null, consent(false, false))).toBe(false);
  });
  it("is true when analytics or marketing goes from on to off", () => {
    expect(consentWasWithdrawn(consent(true, false), consent(false, false))).toBe(true);
    expect(consentWasWithdrawn(consent(false, true), consent(false, false))).toBe(true);
    expect(consentWasWithdrawn(consent(true, true), consent(true, false))).toBe(true);
  });
  it("is false when nothing is switched off", () => {
    expect(consentWasWithdrawn(consent(false, false), consent(true, true))).toBe(false);
    expect(consentWasWithdrawn(consent(true, true), consent(true, true))).toBe(false);
  });
});

describe("stored consent", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    });
    document.cookie = "analytics_consent=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  });

  it("round-trips through cookie and localStorage with the same JSON shape", () => {
    writeStoredConsent(consent(true, false));
    expect(readStoredConsent()).toEqual(consent(true, false));
    expect(JSON.parse(localStorage.getItem("analytics_consent")!)).toEqual(consent(true, false));
  });

  it("overwrites a previous choice", () => {
    writeStoredConsent(consent(true, true));
    writeStoredConsent(consent(false, false));
    expect(readStoredConsent()).toMatchObject({ analytics: false, marketing: false });
  });
});

describe("clearTrackingCookies", () => {
  it("removes GA and Meta cookies and leaves others", () => {
    document.cookie = "_ga=1; path=/";
    document.cookie = "_ga_ABC123=1; path=/";
    document.cookie = "_fbp=1; path=/";
    document.cookie = "session=keep; path=/";
    clearTrackingCookies();
    expect(document.cookie).toContain("session=keep");
    expect(document.cookie).not.toMatch(/(^|; )(_ga|_fbp)/);
  });
});

describe("openCookieSettings", () => {
  it("dispatches the open-cookie-settings window event", () => {
    let fired = 0;
    const handler = () => fired++;
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handler);
    openCookieSettings();
    window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handler);
    expect(fired).toBe(1);
    expect(OPEN_COOKIE_SETTINGS_EVENT).toBe("open-cookie-settings");
  });
});
