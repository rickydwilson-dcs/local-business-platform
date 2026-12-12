import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Structural rules for every tracking tag rendered by <Analytics>.
 *
 * These are cheap, always-on guards that run in CI. They sit beside the browser spec
 * (sites/base-template/e2e/tracking-tags.spec.ts), which proves tags really initialise;
 * this file stops the two mistakes that made the Meta pixel and Google Ads silently
 * dead from being written again. See "Adding a tracking tag" in docs/standards/analytics.md.
 */

const source = readFileSync(resolve(__dirname, "../Analytics.tsx"), "utf8");

/** Every feature flag that switches a tag on. Add the new tag's flag here AND to TAGS in the e2e spec. */
const KNOWN_TAG_FLAGS = ["FEATURE_FACEBOOK_PIXEL", "FEATURE_GA4_ENABLED", "FEATURE_GOOGLE_ADS"];

/** Split the source into the text of each `<Script ... />` element. */
function scriptElements(): string[] {
  return source
    .split("<Script")
    .slice(1)
    .map((chunk) => chunk.slice(0, chunk.indexOf("\n        />") + 1 || chunk.length));
}

describe("tracking tag contract", () => {
  it("does not gate an inline <Script> on onLoad, which an inline script never fires", () => {
    const offenders = scriptElements().filter(
      (el) => el.includes("dangerouslySetInnerHTML") && /\bonLoad\s*=/.test(el)
    );
    // An inline script has no resource to load, so the browser never fires `load` on it and
    // an init hung off onLoad silently never runs (the Meta pixel bug). Put the init in the
    // snippet itself, or load the tag from a `src` and use onLoad there.
    expect(offenders).toEqual([]);
  });

  it("finds the <Script> elements it is checking", () => {
    // Guards the guard: if the source is reformatted so the splitter finds nothing,
    // the test above would pass vacuously.
    expect(scriptElements().length).toBeGreaterThanOrEqual(3);
  });

  it("only renders tags that are registered", () => {
    const used = Array.from(
      new Set(
        [...source.matchAll(/featureFlags\.(FEATURE_[A-Z0-9_]+)/g)]
          .map((m) => m[1])
          .filter((flag) => flag !== "FEATURE_ANALYTICS_ENABLED")
      )
    ).sort();
    // A new tag must be added to KNOWN_TAG_FLAGS here and to TAGS in
    // sites/base-template/e2e/tracking-tags.spec.ts, so it is tested under every consent
    // combination, including without any other tag's consent (the Google Ads bug).
    expect(used).toEqual([...KNOWN_TAG_FLAGS].sort());
  });
});
