import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BUSINESS_EMAIL } from '../lib/contact-info';
import { tgkColorTokens } from '../theme.config';

/**
 * Guards what `/api/contact` actually hands to Resend. Both failure modes below are silent:
 * the handler still returns `{ success: true }` and nothing logs.
 *
 *  1. Reply-to. Resend's REST API field is snake_case `reply_to`; a camelCase `replyTo` is
 *     dropped as an unknown key, so replying to an enquiry would go to the noreply sender.
 *  2. Brand. The template cannot read CSS custom properties, so the route resolves hex from
 *     `theme.config.ts` tokens. Wiring it to the wrong palette ships off-brand mail.
 *
 * PROVENANCE: no real recorded Resend payload exists for this site. The assertion shape is
 * derived from sites/dcs/test/contact-email-branding.test.ts and Resend's documented Send Email
 * API (snake_case `reply_to`, `to`, `from`, `subject`, `html`); it was NOT recorded live. Only
 * `https://api.resend.com/emails` is stubbed; the real handler, CSRF check and template run.
 */

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const ENQUIRER_EMAIL = 'jane.enquirer@example.com';
const FROM_EMAIL = 'enquiries@mail.example.test';
/** The base-template default brand blue, which would appear if the route kept template colours. */
const BASE_TEMPLATE_BLUE = '#3b82f6';

interface ResendPayload {
  from: string;
  to: string;
  subject: string;
  html: string;
  reply_to?: string;
  replyTo?: string;
}

describe('/api/contact: outbound Resend payload', () => {
  let sent: ResendPayload[];
  let originalFetch: typeof fetch;

  beforeEach(async () => {
    sent = [];
    originalFetch = global.fetch;

    vi.stubEnv('SUPABASE_URL', '');
    vi.stubEnv('SUPABASE_SERVICE_KEY', '');
    vi.stubEnv('RESEND_API_KEY', 're_test_key_not_real');
    vi.stubEnv('RESEND_FROM_EMAIL', FROM_EMAIL);
    // Never enforce Turnstile in this test, whatever the shell has set.
    vi.stubEnv('TURNSTILE_SECRET_KEY', '');

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url !== RESEND_ENDPOINT) {
        throw new Error(`unexpected outbound fetch in test: ${url}`);
      }
      sent.push(JSON.parse(init?.body as string) as ResendPayload);
      return new Response(JSON.stringify({ id: 'test-message-id' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    // The route reads RESEND_FROM_EMAIL when the module loads, so import it AFTER stubbing the env
    // (and the CSRF module from the same fresh registry the handler verifies against).
    vi.resetModules();
    const { POST: contactPOST } = await import('../app/api/contact/route');
    const { generateCsrfToken } = await import('@platform/core-components/lib/security/csrf');

    const response = await contactPOST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': generateCsrfToken() },
        body: JSON.stringify({
          name: 'Jane Enquirer',
          email: ENQUIRER_EMAIL,
          phone: '01234 567890',
          service: 'Vehicle graphics',
          message: 'I would like a quote for lettering on two vans.',
          website: '',
        }),
      })
    );

    expect(response.status, 'the handler rejected a valid submission').toBe(200);
    // Business notification first, then the customer confirmation.
    expect(sent).toHaveLength(2);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  it('sends the notification to the business inbox with reply_to set to the enquirer', () => {
    const notification = sent[0];

    expect(BUSINESS_EMAIL).toBe('office@thegraphickings.co.uk');
    expect(notification.to).toBe(BUSINESS_EMAIL);
    expect(notification.from).toContain(FROM_EMAIL);
    expect(notification.reply_to).toBe(ENQUIRER_EMAIL);
    expect(
      Object.keys(notification),
      'camelCase replyTo is silently ignored by the Resend REST API'
    ).not.toContain('replyTo');
    expect(notification.html).toContain('Jane Enquirer');
    expect(notification.html).toContain('Vehicle graphics');
  });

  it('sends the confirmation to the enquirer with reply_to set to the business', () => {
    const confirmation = sent[1];

    expect(confirmation.to).toBe(ENQUIRER_EMAIL);
    expect(confirmation.from).toContain(FROM_EMAIL);
    expect(confirmation.reply_to).toBe(BUSINESS_EMAIL);
    expect(Object.keys(confirmation)).not.toContain('replyTo');
    expect(confirmation.html).not.toMatch(/do not reply/i);
  });

  it('brands both emails with the TGK tokens, not the base-template blue', () => {
    for (const mail of sent) {
      expect(mail.html).toContain(tgkColorTokens.red);
      expect(mail.html.toLowerCase()).not.toContain(BASE_TEMPLATE_BLUE);
    }

    const [notification, confirmation] = sent;
    expect(notification.html).toContain(tgkColorTokens.black);
    expect(notification.html).toContain(tgkColorTokens.paper);
    expect(notification.html).toContain(tgkColorTokens.line);
    expect(confirmation.html).toContain(tgkColorTokens.line);
  });

  it('leaves a genuine enquiry untagged (tagging is on, see contact-spam-tagging.test.ts)', () => {
    expect(sent[0].subject).not.toMatch(/\[SPAM\?\]/);
  });
});
