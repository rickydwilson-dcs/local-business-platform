# CLAUDE.md - NPRacing v1

Guidance for Claude Code when working with `sites/npracing-v1`. Shared conventions are in the root `CLAUDE.md`.

## Overview

The live NPRacing site, using the "Grid Box" design the client chose over v3. All NPRacing work happens here.

- **Content types:** `brand`, `merch`, `news`, `sponsors` and `team` under `content/`. This is a race-team site, so there are no services or locations routes.
- **Theme:** self-contained in `theme.config.ts`: black, red and off-white only, taken from the team logo. `surface.inverse` is deliberately the light end of the palette, because the page background is already near-black.
