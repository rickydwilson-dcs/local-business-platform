"use client";

/**
 * Button that reopens the cookie preferences dialog.
 * Drop it into any footer or policy page; it fires the `open-cookie-settings`
 * window event that ConsentManager listens for. Server components can render
 * it directly.
 */

import type { ReactNode } from "react";
import { openCookieSettings } from "../../lib/analytics/consent-storage";

interface CookieSettingsLinkProps {
  children?: ReactNode;
  className?: string;
}

export function CookieSettingsLink({
  children = "Cookie settings",
  className = "text-brand-primary hover:underline underline font-medium",
}: CookieSettingsLinkProps) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {children}
    </button>
  );
}
