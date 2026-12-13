/**
 * Shared "commission a plugin" call to action, used on the index and every
 * plugin page. Links to the site's own /contact route, like the About page's
 * `.btn` pair.
 */

import Link from 'next/link';

const ARROW = (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2 8h11M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface PluginsCtaProps {
  eyebrow?: string;
  heading?: string;
  lead?: string;
  label?: string;
}

export function PluginsCta({
  eyebrow = 'Commission one',
  heading = 'Need a WordPress plugin built for your site?',
  lead = 'If an off-the-shelf plugin gets you most of the way there, tell us what is missing.',
  label = 'Talk to us',
}: PluginsCtaProps = {}) {
  return (
    <section className="sec p--ink" data-ground="ink" id="build-one">
      <div className="measure">
        <p className="eyeless">{eyebrow}</p>
        <h2 className="res">{heading}</h2>
        <p className="lead">{lead}</p>
        <div className="plug__cta">
          <Link className="btn" href="/contact">
            {label}
            {ARROW}
          </Link>
        </div>
      </div>
    </section>
  );
}
