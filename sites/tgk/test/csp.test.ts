import { afterEach, describe, expect, it, vi } from 'vitest';
// Import the REAL exported Next.js config (already wrapped by withMDX) so
// this test exercises the actual emitted header, not a hand-written copy.
import nextConfig from '../next.config';

interface HeaderEntry {
  key: string;
  value: string;
}

interface HeaderGroup {
  source: string;
  headers: HeaderEntry[];
}

const R2_HOST = 'pub-a159d5c51e44442897e06986a53dda1d.r2.dev';

async function getCspHeaderValue(): Promise<string> {
  const config = nextConfig as unknown as {
    headers: () => Promise<HeaderGroup[]>;
  };
  const groups = await config.headers();
  const catchAll = groups.find((g) => g.source === '/(.*)');
  if (!catchAll) {
    throw new Error('No catch-all header group found in next.config.ts headers()');
  }
  const csp = catchAll.headers.find((h) => h.key === 'Content-Security-Policy');
  if (!csp) {
    throw new Error('No Content-Security-Policy header found in the catch-all header group');
  }
  return csp.value;
}

describe('tgk CSP', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  for (const env of ['development', 'production'] as const) {
    it(`allows the R2 host in img-src and media-src in ${env}`, async () => {
      vi.stubEnv('NODE_ENV', env);
      const csp = await getCspHeaderValue();
      expect(csp).toMatch(new RegExp(`img-src [^;]*${R2_HOST.replace(/\./g, '\\.')}`));
      expect(csp).toMatch(new RegExp(`media-src 'self' ${R2_HOST.replace(/\./g, '\\.')}`));
    });
  }

  it('allows Google Ads: doubleclick and google.com for script, connect and img; GTM for img', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const csp = await getCspHeaderValue();
    expect(csp).toMatch(/script-src [^;]*\*\.doubleclick\.net/);
    expect(csp).toMatch(/connect-src [^;]*www\.google\.com[^;]*\*\.doubleclick\.net/);
    expect(csp).toMatch(/img-src [^;]*www\.google\.com[^;]*\*\.doubleclick\.net/);
    expect(csp).toMatch(/img-src [^;]*\*\.googletagmanager\.com/);
  });

  it('allows the Meta pixel: fbevents.js host in script-src and the /tr beacon in img-src', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const csp = await getCspHeaderValue();
    expect(csp).toMatch(/script-src [^;]*\*\.facebook\.net/);
    expect(csp).toMatch(/img-src [^;]*\*\.facebook\.com/);
  });

  it("includes 'unsafe-eval' in script-src only in development", async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect(await getCspHeaderValue()).toContain("'unsafe-eval'");
  });

  it("never includes 'unsafe-eval' in production", async () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(await getCspHeaderValue()).not.toContain("'unsafe-eval'");
  });
});
