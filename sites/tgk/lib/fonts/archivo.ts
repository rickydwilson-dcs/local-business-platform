import localFont from 'next/font/local';

/**
 * Archivo variable, self-hosted (Latin subset, wght 100-900 + wdth 62-125), from
 * @fontsource-variable/archivo@5.3.0 `archivo-latin-wdth-normal.woff2` (90,104 bytes, SIL OFL,
 * see ARCHIVO-OFL-LICENSE.txt beside it).
 *
 * Why not next/font/google: it cannot combine `axes: ['wdth']` with a discrete weight (hard build
 * error) and `weight: 'variable'` ships the whole axis. The prototype's headings use
 * `font-stretch: 70%`, so the wdth axis is required.
 *
 * Weights used by the prototype CSS: 500, 600, 700, 800. Stretches used: 70, 72, 75, 85, 100%.
 * The declared ranges let the browser interpolate any of them from the one file.
 */
export const archivo = localFont({
  src: './archivo-latin-wdth-normal.woff2',
  variable: '--font-archivo',
  display: 'swap',
  weight: '100 900',
  style: 'normal',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  // Off so glyphs the Latin subset lacks (U+2192 "→") fall through to system-ui exactly as in the
  // prototype. With the default adjusted fallback ("archivo Fallback" = Arial) they rendered as
  // Arial's thin arrow instead of the system font's heavier one.
  adjustFontFallback: false,
  fallback: ['system-ui', 'sans-serif'],
});
