/**
 * Contact Form API Endpoint
 *
 * POST /api/contact
 * Uses shared createContactHandler factory from core-components.
 *
 * Recipient: `BUSINESS_EMAIL` is `siteConfig.business.email` (lib/contact-info.ts), not an env
 * var, so enquiries go to the real inbox as soon as `RESEND_API_KEY` is set. Both emails set
 * Resend's snake_case `reply_to` inside the factory (notification -> enquirer, confirmation ->
 * business); `test/contact-email.test.ts` asserts the outbound payload.
 *
 * Deliberately NOT enabled here: `spamTagging` (an opt-in that only DCS has taken). Turnstile is
 * enforced by the factory only where `TURNSTILE_SECRET_KEY` is set, and the form renders the
 * widget only where `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set; the two are set together, in
 * Production only, as a live deploy step.
 */

import { createContactHandler } from '@platform/core-components/lib/api/contact-route';
import { siteConfig } from '@/site.config';
import { BUSINESS_EMAIL, BUSINESS_NAME } from '@/lib/contact-info';
import { tgkColorTokens } from '@/theme.config';

/**
 * Email clients cannot read the site's CSS custom properties, so the hex is resolved here from
 * the same token source (`theme.config.ts`) the stylesheet is generated from. The template
 * renders on a white page, so the muted text uses `line` (#5A4B44) rather than `muted`
 * (#B5A9A2), which would be near-invisible on white.
 */
export const POST = createContactHandler({
  siteSlug: siteConfig.slug,
  businessName: BUSINESS_NAME,
  businessEmail: BUSINESS_EMAIL,
  fromEmail: process.env.RESEND_FROM_EMAIL || 'noreply@resend.dev',
  themeColors: {
    brandPrimary: tgkColorTokens.red,
    textPrimary: tgkColorTokens.black,
    background: tgkColorTokens.paper,
    textMuted: tgkColorTokens.line,
  },
  rateLimit: siteConfig.features.rateLimit,
});
