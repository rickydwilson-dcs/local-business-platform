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
 * Spam tagging is ON (opted in 2026-12-04 at the owner's request): a submission that scores as
 * a sales pitch gets a `[SPAM?]` prefix on the notification subject so one mail rule can file
 * it. It never blocks: a flagged message is still delivered in full, keeps its `reply_to`, and
 * still gets a confirmation. No preset is passed on purpose: the only one, `ProfessionalService`,
 * exempts SEO vocabulary ("organic traffic", "SERP") because DCS sells SEO, and for a sign and
 * print shop that would hide exactly the pitches worth tagging. The baseline was calibrated on
 * DCS and Colossus samples, not TGK mail, so tune from real submissions, never by lowering the
 * threshold (see `spam-score.ts`). Turnstile is enforced by the factory only where
 * `TURNSTILE_SECRET_KEY` is set, and the form renders the widget only where
 * `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set; both are set together, in Production only.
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
  spamTagging: { rules: {} },
});
