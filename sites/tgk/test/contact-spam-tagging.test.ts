import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST as contactPOST } from '../app/api/contact/route';
import { generateCsrfToken } from '@platform/core-components/lib/security/csrf';

/**
 * End-to-end check that spam tagging is WIRED on this site, not merely implemented.
 *
 * `packages/core-components/src/lib/__tests__/spam-score.test.ts` calibrates the scorer against a
 * labelled corpus. This asks a different question: does THIS route pass `spamTagging` through,
 * and does the verdict reach the subject line Resend is given? A scorer that is never called
 * would pass every test over there and change nothing in the inbox.
 *
 * So this drives the real handler with a real CSRF token, stubs only the Resend endpoint, and
 * reads the exact JSON that would have gone out. Modelled on
 * sites/dcs/test/contact-spam-tagging.test.ts.
 *
 * The deliverability invariant matters as much as the tagging: a flagged submission must still
 * be sent, still carry its `reply_to`, and still produce a customer confirmation. Tagging is
 * advisory; if a change starts dropping flagged mail, these assertions fail.
 *
 * PROVENANCE: SPAM_MESSAGE is a real pitch that reached the DCS inbox on 29 September 2026,
 * anonymised. There is no labelled TGK corpus yet: the baseline rules were calibrated on DCS and
 * Colossus mail. GENUINE_MESSAGE is a synthetic customer enquiry written for this test, not a
 * recorded one. Resend's payload shape is derived from its documented API, not recorded live.
 */

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

interface ResendPayload {
  to: string;
  subject: string;
  html: string;
  reply_to?: string;
}

const SPAM_MESSAGE =
  'Hello Team, Hope you are doing well and staying safe!! I provide high-quality guest posting ' +
  'and link-building services designed to boost your SEO performance. I have access to ' +
  'high-authority websites with strong DA, DR, and organic traffic. Our placements include ' +
  'permanent, do-follow links. I would love to support your business promotion projects. ' +
  'Please let me know if you are interested, and I will send over our site lists for your review.';

const GENUINE_MESSAGE =
  "Hi, I hope you're well. We have two white vans and would like our name and number on the " +
  'sides, plus a magnetic sign for the car. Can you give us a quote and tell us how long it ' +
  'would take?';

describe('/api/contact: spam tagging on the outbound payload', () => {
  let sent: ResendPayload[];
  let originalFetch: typeof fetch;

  beforeEach(() => {
    sent = [];
    originalFetch = global.fetch;

    vi.stubEnv('SUPABASE_URL', '');
    vi.stubEnv('SUPABASE_SERVICE_KEY', '');
    vi.stubEnv('RESEND_API_KEY', 're_test_key_not_real');

    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url !== RESEND_ENDPOINT) throw new Error(`unexpected outbound fetch: ${url}`);
      sent.push(JSON.parse(init?.body as string) as ResendPayload);
      return new Response(JSON.stringify({ id: 'test-message-id' }), { status: 200 });
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  async function submit(message: string, email: string, phone: string | null) {
    const response = await contactPOST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': generateCsrfToken() },
        body: JSON.stringify({
          name: 'Test Sender',
          email,
          phone: phone ?? '',
          message,
          website: '',
        }),
      })
    );
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(2);
    return { notification: sent[0], confirmation: sent[1] };
  }

  it('prefixes the notification subject when a submission scores as spam', async () => {
    const { notification } = await submit(
      SPAM_MESSAGE,
      'digitalstrategist.pg@example.com',
      '+91 90000 00000'
    );

    expect(notification.subject).toMatch(/^\[SPAM\?\] New Contact:/);
    // The body explains the verdict rather than tagging silently.
    expect(notification.html).toMatch(/Tagged as likely spam/);
  });

  it('still delivers a flagged submission in full: tagging is advisory, never a block', async () => {
    const { notification, confirmation } = await submit(
      SPAM_MESSAGE,
      'digitalstrategist.pg@example.com',
      '+91 90000 00000'
    );

    expect(notification.html).toContain('guest posting');
    expect(notification.html).toContain('site lists for your review');
    expect(notification.reply_to).toBe('digitalstrategist.pg@example.com');
    expect(confirmation.to).toBe('digitalstrategist.pg@example.com');
  });

  it('leaves a genuine enquiry untagged', async () => {
    const { notification } = await submit(
      GENUINE_MESSAGE,
      'hello@a-real-business.example.com',
      '07000 000005'
    );

    expect(notification.subject).toMatch(/^New Contact:/);
    expect(notification.subject).not.toContain('[SPAM?]');
    expect(notification.html).not.toMatch(/Tagged as likely spam/);
  });

  it('flags offer grammar from a sender with no SEO vocabulary at all', async () => {
    const { notification } = await submit(
      'I would like to send you a proposal for your website. If you are interested, I can send ' +
        'over our pricing.',
      'someone@example.com',
      null
    );
    expect(notification.subject).toContain('[SPAM?]');
  });
});
