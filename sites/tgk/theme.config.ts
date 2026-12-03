import type { ComponentRegistry, DeepPartialThemeConfig } from '@platform/theme-system';

/**
 * The Graphic Kings Theme Configuration
 *
 * Source of truth: the approved Direction A prototype's `:root` custom properties
 * (output/sessions/2026-11/2026-11-08_tgk-prototype/prototype/a-black-red/styles.css).
 *
 * TOKEN MAPPING (decided Phase 2):
 *  - Every prototype `--tgk-<name>` colour is a `colors.custom.tgk<Name>` entry, which the
 *    theme-system plugin emits as `--color-tgk-<name>` (so `--tgk-red` <-> `--color-tgk-red`).
 *    `app/globals.css` re-exposes each as a `--tgk-<name>: var(--color-tgk-<name>)` alias so the
 *    ported prototype CSS (Phase 4) can keep referencing `--tgk-*` unchanged, with this file the
 *    single source of the value. Tailwind gets them as `bg-tgk-red`, `text-tgk-paper`, etc.
 *  - The standard brand/surface/overlay slots are ALSO filled from the same values so the shared
 *    components (`bg-brand-primary`, `text-surface-foreground`) re-theme correctly.
 *  - Non-colour layout tokens (`--tgk-gutter`, `--tgk-max`, `--tgk-header-h`) have no theme-system
 *    slot; they live in `tgkLayoutTokens` below and are mirrored in globals.css `:root`
 *    (test/tokens.test.ts asserts config, globals.css and the prototype all agree).
 *  - `--tgk-font` is the Archivo stack; the web font itself is loaded by `lib/fonts/archivo.ts`
 *    as `--font-archivo` and wired into `typography.fontFamily` below.
 */

/** Prototype `:root` colours, keyed by the `--tgk-*` suffix. */
export const tgkColorTokens = {
  black: '#160E0B',
  surface: '#241915',
  line: '#5A4B44',
  red: '#DD201B',
  paper: '#F4EFE9',
  white: '#FFFFFF',
  muted: '#B5A9A2',
} as const;

/** Prototype `:root` non-colour layout tokens, keyed by the `--tgk-*` suffix. */
export const tgkLayoutTokens = {
  gutter: 'clamp(1.25rem, 4vw, 3rem)',
  max: '82rem',
  'header-h': '4.75rem',
} as const;

/**
 * Colours the prototype's `inner.css` writes as literals rather than `:root` variables (Phase 4
 * stylesheet port). Emitted as `--color-tgk-<kebab>` and aliased `--tgk-<kebab>` in globals.css.
 *  - tapeKings / clothingKings: sister-brand top borders on the About page cards (`.k--blue`,
 *    `.k--yellow`, prototype `#1990da` / `#f2c200`).
 *  - ink: the portfolio tile placeholder (`.pf-grid a`, `#000`) and base of its caption gradient
 *    (`rgba(0,0,0,.85)`, now `color-mix(var(--tgk-ink) 85%)`).
 *  - lightbox: the portfolio lightbox backdrop (`.pf-lb`, `rgba(10,6,4,.96)`).
 */
export const tgkExtraColorTokens = {
  tapeKings: '#1990DA',
  clothingKings: '#F2C200',
  ink: '#000000',
  lightbox: 'rgba(10, 6, 4, 0.96)',
} as const;

/** Prototype `--tgk-font` family list, minus the quoted web-font name (supplied by next/font). */
export const tgkFontFallbacks = ['system-ui', 'sans-serif'] as const;

const custom: Record<string, string> = Object.fromEntries(
  Object.entries({ ...tgkColorTokens, ...tgkExtraColorTokens }).map(([name, value]) => [
    `tgk${name.charAt(0).toUpperCase()}${name.slice(1)}`,
    value,
  ])
);

export const themeConfig: DeepPartialThemeConfig = {
  colors: {
    brand: {
      primary: tgkColorTokens.red,
      primaryHover: tgkColorTokens.white, // prototype .btn:hover is white fill / black text
      secondary: tgkColorTokens.paper,
      accent: tgkColorTokens.red,
      onPrimary: tgkColorTokens.white,
    },
    surface: {
      background: tgkColorTokens.black,
      foreground: tgkColorTokens.paper,
      muted: tgkColorTokens.surface,
      mutedForeground: tgkColorTokens.muted,
      card: tgkColorTokens.surface,
      cardBorder: tgkColorTokens.line,
    },
    custom,
    semantic: {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    },
    overlay: {
      dark: 'rgba(22, 14, 11, 0.8)', // tgk-black with opacity (derived, not in prototype)
      light: 'rgba(255, 255, 255, 0.8)',
      primary: 'rgba(221, 32, 27, 0.8)', // tgk-red with opacity (derived, not in prototype)
    },
  },

  typography: {
    fontFamily: {
      // Archivo variable (wght + wdth) via next/font/local, `--font-archivo` set on <html>.
      sans: ['var(--font-archivo)', ...tgkFontFallbacks],
      heading: ['var(--font-archivo)', ...tgkFontFallbacks],
    },
    // Typography scale uses defaults from theme-system
  },

  components: {
    button: {
      borderRadius: '0',
      fontWeight: 800,
    },
    card: {
      borderRadius: '0',
      shadow: 'sm',
    },
    hero: {
      variant: 'centered',
    },
    navigation: {
      style: 'solid',
    },
  },
};

export const registry: ComponentRegistry = {
  theme: 'vega',
  heroVariant: 'split',
  headerVariant: 'light',
  cardVariant: 'standard',
  sectionVariant: 'standard',
};
