# CLAUDE.md - NPRacing v3

Guidance for Claude Code when working with `sites/npracing-v3`. Shared conventions are in the root `CLAUDE.md`.

## Overview

Frozen reference. The client chose `sites/npracing-v1`, so make NPRacing changes there, not here. This site is kept, and stays deployed, so its "Number 51" design can be reused for another client.

- **Content types:** `brand`, `merch`, `news` and `team` under `content/`. There are no services or locations routes.
- **Theme:** self-contained in `theme.config.ts`: near-black page, racing red, square edges, Bebas Neue headings and Barlow body. To reuse the look, copy that file and the site's components into the new site.
