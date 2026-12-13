/**
 * "Examples of the work" cards at the end of the /services/wordpress-plugins
 * body, plus the contact CTA. Rendered by the service route for that slug.
 */

import Link from 'next/link';
import type { Plugin } from '@/lib/plugins';
import { PluginCards } from './plugin-card';

export function PluginExamples({ plugins }: { plugins: Plugin[] }) {
  return (
    <div className="plug__examples">
      {plugins.length > 0 && <PluginCards plugins={plugins} />}
      <div className="plug__cta">
        <Link className="btn" href="/contact">
          Talk to me
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M2 8h11M9 4l4 4-4 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}
