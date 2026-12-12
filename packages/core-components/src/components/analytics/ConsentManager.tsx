"use client";

/**
 * GDPR-Compliant Consent Manager Component
 * Handles user consent for analytics, marketing, and functional cookies
 */

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Settings, Check, X, Info, Cookie } from "lucide-react";
import { ConsentState, ConsentBannerConfig, FeatureFlags } from "@/lib/analytics/types";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import {
  CONSENT_COOKIE_NAME,
  CONSENT_VERSION,
  OPEN_COOKIE_SETTINGS_EVENT,
  clearTrackingCookies,
  consentWasWithdrawn,
  openCookieSettings,
  readStoredConsent,
  writeStoredConsent,
} from "../../lib/analytics/consent-storage";

interface ConsentManagerProps {
  enabled?: boolean;
  config?: Partial<ConsentBannerConfig>;
  onConsentChange?: (consent: ConsentState) => void;
  className?: string;
  reloadOnConsent?: boolean;
}

const defaultConfig: ConsentBannerConfig = {
  title: "We value your privacy",
  description:
    "We use cookies and similar technologies to provide, protect and improve our services and to personalise content. You can choose which categories of cookies to accept.",
  acceptAllText: "Accept All",
  rejectAllText: "Reject All",
  customizeText: "Customize",
  privacyPolicyUrl: "/privacy-policy",
  cookiePolicyUrl: "/cookie-policy",
};

export function ConsentManager({
  enabled = false,
  config = {},
  onConsentChange,
  className = "",
  reloadOnConsent = false,
}: ConsentManagerProps) {
  const pathname = usePathname();
  const [showBanner, setShowBanner] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasStoredConsent, setHasStoredConsent] = useState(false);
  const [featureFlags, setFeatureFlags] = useState<Partial<FeatureFlags>>({});
  const [customConsent, setCustomConsent] = useState({
    analytics: false,
    marketing: false,
    functional: true, // Functional cookies are required
  });

  const rejectButtonRef = useRef<HTMLButtonElement>(null);
  const closeCustomizeRef = useRef<HTMLButtonElement>(null);

  const { containerRef: bannerRef } = useFocusTrap({
    isOpen: showBanner && !showCustomize,
    initialFocusRef: rejectButtonRef,
    restoreFocus: false, // Banner auto-appears on page load, no trigger element
  });

  const { containerRef: customizeRef } = useFocusTrap({
    isOpen: showCustomize,
    onEscape: () => setShowCustomize(false),
    initialFocusRef: closeCustomizeRef,
  });

  const mergedConfig = { ...defaultConfig, ...config };

  // Don't show banner on privacy/cookie policy pages
  const isOnPolicyPages = pathname === "/privacy-policy" || pathname === "/cookie-policy";

  // Load feature flags from environment
  useEffect(() => {
    setFeatureFlags({
      FEATURE_ANALYTICS_ENABLED: process.env.NEXT_PUBLIC_FEATURE_ANALYTICS_ENABLED === "true",
      FEATURE_GA4_ENABLED: process.env.NEXT_PUBLIC_FEATURE_GA4_ENABLED === "true",
      FEATURE_FACEBOOK_PIXEL: process.env.NEXT_PUBLIC_FEATURE_FACEBOOK_PIXEL === "true",
      FEATURE_GOOGLE_ADS: process.env.NEXT_PUBLIC_FEATURE_GOOGLE_ADS === "true",
    });
  }, []);

  // Load existing consent on mount
  useEffect(() => {
    if (!enabled) {
      setShowBanner(false);
      return;
    }

    const existingConsent = readStoredConsent();
    // The reopen control stays available on policy pages; only the banner is suppressed there
    setHasStoredConsent(Boolean(existingConsent));

    // Show banner only when no consent is stored and we're not on a policy page
    setShowBanner(!existingConsent && !isOnPolicyPages);
  }, [enabled, isOnPolicyPages]);

  // Reopen preferences on request (floating icon, footer link, policy page button)
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const handleOpen = () => {
      const stored = readStoredConsent();
      if (stored) {
        // Pre-tick the dialog with the stored choices
        setCustomConsent({
          analytics: Boolean(stored.analytics),
          marketing: Boolean(stored.marketing),
          functional: true,
        });
      }
      setShowCustomize(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, [enabled]);

  // Handle consent acceptance
  const handleConsent = useCallback(
    async (consentChoices: { analytics: boolean; marketing: boolean; functional: boolean }) => {
      setLoading(true);

      try {
        const consent: ConsentState = {
          ...consentChoices,
          functional: true, // Always true for functional cookies
          timestamp: Date.now(),
          version: CONSENT_VERSION,
        };

        const previousConsent = readStoredConsent();
        const withdrawn = consentWasWithdrawn(previousConsent, consent);

        writeStoredConsent(consent);
        setHasStoredConsent(true);
        setShowBanner(false);
        setShowCustomize(false);

        // Notify parent component
        onConsentChange?.(consent);

        // Trigger page reload to apply consent changes
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("consent-updated", { detail: consent }));

          // Switching a category off must actually stop tracking. Loaded GA4/Meta
          // scripts can't be unloaded, so remove their cookies and reload without them.
          if (withdrawn) {
            clearTrackingCookies();
            setTimeout(() => {
              window.location.reload();
            }, 150);
          } else if (reloadOnConsent) {
            // Optional page reload after consent decision
            setTimeout(() => {
              window.location.reload();
            }, 500);
          }
        }
      } catch (error) {
        console.error("Error saving consent:", error);
      } finally {
        setLoading(false);
      }
    },
    [onConsentChange, reloadOnConsent]
  );

  // Accept all cookies
  const handleAcceptAll = useCallback(() => {
    handleConsent({
      analytics: true,
      marketing: true,
      functional: true,
    });
  }, [handleConsent]);

  // Reject all non-essential cookies
  const handleRejectAll = useCallback(() => {
    handleConsent({
      analytics: false,
      marketing: false,
      functional: true,
    });
  }, [handleConsent]);

  // Save custom preferences
  const handleSaveCustom = useCallback(() => {
    handleConsent(customConsent);
  }, [handleConsent, customConsent]);

  // Show customize panel
  const handleCustomize = useCallback(() => {
    setShowCustomize(true);
  }, []);

  // Determine if analytics cookies should be shown
  const showAnalyticsCookies =
    featureFlags.FEATURE_ANALYTICS_ENABLED && featureFlags.FEATURE_GA4_ENABLED;

  // Determine if marketing cookies should be shown
  const showMarketingCookies =
    featureFlags.FEATURE_FACEBOOK_PIXEL || featureFlags.FEATURE_GOOGLE_ADS;

  // Get cookie categories to display
  const getCookieCategories = () => {
    const categories = [
      {
        id: "functional",
        title: "Essential Cookies",
        description:
          "These cookies are necessary for the website to function and cannot be switched off. They are usually only set in response to actions made by you such as setting your privacy preferences or filling in forms.",
        required: true,
        enabled: true,
        value: customConsent.functional,
      },
    ];

    if (showAnalyticsCookies) {
      categories.push({
        id: "analytics",
        title: "Analytics Cookies",
        description:
          "These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously. This helps us improve our services.",
        required: false,
        enabled: true,
        value: customConsent.analytics,
      });
    }

    if (showMarketingCookies) {
      categories.push({
        id: "marketing",
        title: "Marketing Cookies",
        description:
          "These cookies are used to track visitors across websites to display relevant advertisements and measure campaign effectiveness. They help us show you ads that might interest you.",
        required: false,
        enabled: true,
        value: customConsent.marketing,
      });
    }

    return categories;
  };

  // Don't render if disabled
  if (!enabled) {
    return null;
  }

  return (
    <>
      {/* Persistent control to reopen preferences once a choice has been made */}
      {hasStoredConsent && (
        <button
          type="button"
          onClick={openCookieSettings}
          aria-label="Cookie settings"
          title="Cookie settings"
          className="fixed bottom-4 left-4 z-40 w-11 h-11 bg-brand-primary text-white rounded-full shadow-lg flex items-center justify-center hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 transition-all duration-200"
        >
          <Cookie className="w-5 h-5" aria-hidden="true" />
        </button>
      )}

      {showBanner && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black bg-opacity-25 backdrop-blur-sm z-40" />

          {/* Main consent banner */}
          <div
            ref={bannerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Cookie consent"
            className={`fixed bottom-0 left-0 right-0 bg-surface-card border-t border-surface-subtle shadow-2xl z-50 ${className}`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-brand-primary rounded-full flex items-center justify-center mt-1">
                      <Cookie className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-surface-foreground mb-2">
                        {mergedConfig.title}
                      </h3>
                      <p className="text-sm text-surface-secondary leading-relaxed mb-3">
                        {mergedConfig.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-xs">
                        <Link
                          href={mergedConfig.privacyPolicyUrl}
                          className="text-brand-primary hover:text-blue-800 underline font-medium"
                        >
                          <Info className="w-3 h-3 inline mr-1" />
                          Privacy Policy
                        </Link>
                        <Link
                          href={mergedConfig.cookiePolicyUrl}
                          className="text-brand-primary hover:text-blue-800 underline font-medium"
                        >
                          <Shield className="w-3 h-3 inline mr-1" />
                          Cookie Policy
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 lg:ml-8 lg:flex-shrink-0">
                  <button
                    ref={rejectButtonRef}
                    onClick={handleRejectAll}
                    disabled={loading}
                    className="px-6 py-3 text-sm font-medium text-surface-secondary bg-surface-subtle border border-surface-subtle rounded-lg hover:bg-surface-subtle hover:border-surface-foreground transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    aria-label="Reject all non-essential cookies"
                  >
                    <X className="w-4 h-4" />
                    {loading ? "Processing..." : mergedConfig.rejectAllText}
                  </button>
                  <button
                    onClick={handleCustomize}
                    disabled={loading}
                    className="px-6 py-3 text-sm font-medium text-surface-secondary bg-surface-card border border-surface-subtle rounded-lg hover:bg-surface-subtle hover:border-surface-foreground transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    aria-label="Customize cookie preferences"
                  >
                    <Settings className="w-4 h-4" />
                    {mergedConfig.customizeText}
                  </button>
                  <button
                    onClick={handleAcceptAll}
                    disabled={loading}
                    className="px-6 py-3 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    aria-label="Accept all cookies"
                  >
                    <Check className="w-4 h-4" />
                    {loading ? "Processing..." : mergedConfig.acceptAllText}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Customize modal */}
      {showCustomize && (
        <div
          ref={customizeRef}
          role="dialog"
          aria-modal="true"
          aria-label="Cookie preferences"
          className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-surface-card rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-300">
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-primary to-blue-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <Settings className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Cookie Preferences</h2>
                </div>
                <button
                  ref={closeCustomizeRef}
                  onClick={() => setShowCustomize(false)}
                  disabled={loading}
                  className="w-8 h-8 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg flex items-center justify-center text-white transition-all duration-200 disabled:opacity-50"
                  aria-label="Close cookie preferences"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <p className="text-surface-tertiary mb-6">
                Choose which cookies you&apos;d like to accept. You can change these settings at any
                time.
              </p>

              <div className="space-y-4">
                {getCookieCategories().map((category) => (
                  <div
                    key={category.id}
                    className={`relative border rounded-xl p-5 transition-all duration-200 ${
                      category.required
                        ? "bg-surface-subtle border-surface-subtle"
                        : "bg-surface-card border-surface-subtle hover:border-brand-primary hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-surface-foreground">
                            {category.title}
                          </h3>
                          {category.required && (
                            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                              Required
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-surface-tertiary leading-relaxed">
                          {category.description}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={category.value}
                            disabled={category.required || loading}
                            aria-label={`${category.title} cookies`}
                            onChange={(e) => {
                              if (category.id === "analytics") {
                                setCustomConsent((prev) => ({
                                  ...prev,
                                  analytics: e.target.checked,
                                }));
                              } else if (category.id === "marketing") {
                                setCustomConsent((prev) => ({
                                  ...prev,
                                  marketing: e.target.checked,
                                }));
                              }
                            }}
                          />
                          <div
                            className={`w-11 h-6 rounded-full transition-all duration-200 ${
                              category.required
                                ? "bg-green-400 cursor-not-allowed"
                                : category.value
                                  ? "bg-brand-primary peer-focus:ring-4 peer-focus:ring-blue-200"
                                  : "bg-surface-muted-foreground peer-focus:ring-4 peer-focus:ring-gray-200"
                            } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                          >
                            <div
                              className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-200 ${
                                category.value ? "translate-x-5" : "translate-x-0.5"
                              }`}
                            />
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Additional Information */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">About Your Data</h4>
                    <p className="text-sm text-blue-800">
                      We are committed to protecting your privacy. Analytics data is collected
                      anonymously, and marketing cookies help us show you relevant content. You can
                      withdraw consent at any time.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-surface-subtle px-6 py-4 bg-surface-subtle">
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-between">
                <button
                  onClick={() => setShowCustomize(false)}
                  disabled={loading}
                  className="px-6 py-2.5 text-sm font-medium text-surface-secondary bg-surface-card border border-surface-subtle rounded-lg hover:bg-surface-subtle hover:border-surface-foreground transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCustom}
                  disabled={loading}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save Preferences
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Hook to get current consent state
export function useConsent() {
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load consent from storage
    const loadConsent = () => {
      try {
        if (typeof document !== "undefined") {
          const cookieValue = document.cookie
            .split("; ")
            .find((row) => row.startsWith(`${CONSENT_COOKIE_NAME}=`))
            ?.split("=")[1];

          if (cookieValue) {
            const parsedConsent = JSON.parse(decodeURIComponent(cookieValue));
            setConsent(parsedConsent);
          }
        }
      } catch (error) {
        console.error("Error loading consent:", error);
      } finally {
        setLoading(false);
      }
    };

    loadConsent();

    // Listen for consent updates
    const handleConsentUpdate = (event: CustomEvent) => {
      setConsent(event.detail);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("consent-updated", handleConsentUpdate as EventListener);

      return () => {
        window.removeEventListener("consent-updated", handleConsentUpdate as EventListener);
      };
    }
  }, []);

  return { consent, loading };
}
