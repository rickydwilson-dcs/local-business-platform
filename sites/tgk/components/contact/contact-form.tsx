'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  TurnstileWidget,
  TURNSTILE_SITE_KEY,
} from '@platform/core-components/components/ui/contact-form/turnstile-widget';

/** The prototype's "What's it for?" options (contact.html), verbatim. */
export const ENQUIRY_OPTIONS = [
  'Vehicle graphics',
  'Signs and signage',
  'Banners',
  'Large format, window and wall',
  'Stickers and labels',
  'Print and stationery',
  'Design',
  'Not sure',
] as const;

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Prototype contact form markup (`.ct-form form`), wired to `/api/contact`.
 * CSRF token comes from `/api/csrf-token`; the Turnstile widget renders only when
 * `NEXT_PUBLIC_TURNSTILE_SITE_KEY` was set at build.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [csrfToken, setCsrfToken] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);

  const fetchCsrf = useCallback(async () => {
    try {
      const res = await fetch('/api/csrf-token');
      if (res.ok) setCsrfToken(((await res.json()) as { token: string }).token);
    } catch {
      // The submit will fail with a visible error; nothing to do here.
    }
  }, []);

  useEffect(() => {
    void fetchCsrf();
  }, [fetchCsrf]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setStatus('error');
      setMessage('Please wait for the security check to finish, then try again.');
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-csrf-token': csrfToken },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          service: data.get('service'),
          message: data.get('message'),
          website: data.get('website'),
          turnstileToken,
        }),
      });
      const json = (await res.json()) as { success?: boolean; message?: string; error?: string };
      if (json.success) {
        setStatus('sent');
        setMessage(json.message ?? 'Thank you for your message.');
        form.reset();
      } else {
        setStatus('error');
        setMessage(
          json.error ?? 'Something went wrong. Please try again or call us on 01323 589 700.'
        );
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please check your connection or call us on 01323 589 700.');
    } finally {
      // CSRF and Turnstile tokens are single-use: always fetch / reset after an attempt.
      void fetchCsrf();
      setTurnstileToken('');
      setTurnstileReset((n) => n + 1);
    }
  }

  if (status === 'sent') {
    return (
      <div className="ct-status" role="status">
        <p className="ct-status-h">Enquiry sent</p>
        <p>{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="row">
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" maxLength={30} />
        </label>
      </div>
      <div className="row">
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          What&apos;s it for?
          <select name="service" defaultValue="">
            <option value="">Choose a service</option>
            {ENQUIRY_OPTIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Tell us more
        <textarea name="message" rows={3} required maxLength={2000} />
      </label>
      {/* Honeypot: hidden from people and assistive tech; the server drops any submission that fills it. */}
      <div className="ct-hp" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {TURNSTILE_SITE_KEY && (
        <TurnstileWidget
          siteKey={TURNSTILE_SITE_KEY}
          onToken={setTurnstileToken}
          resetSignal={turnstileReset}
        />
      )}
      <div className="row row--end">
        <button className="btn" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Send enquiry'}
        </button>
      </div>
      {status === 'error' && (
        <p className="ct-status ct-status--error" role="alert">
          {message}
        </p>
      )}
    </form>
  );
}
