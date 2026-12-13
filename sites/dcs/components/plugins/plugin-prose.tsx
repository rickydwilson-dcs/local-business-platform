/**
 * Renders parsed readme blocks (`lib/plugin-readme.ts`) as plain React
 * elements inside the kit's `.prose` column. No raw HTML is ever injected.
 */

import { parseReadme, type Block, type InlineNode } from '@/lib/plugin-readme';

function Inline({ nodes }: { nodes: InlineNode[] }) {
  return (
    <>
      {nodes.map((n, i) =>
        n.type === 'code' ? (
          <code key={i}>{n.text}</code>
        ) : n.type === 'strong' ? (
          <strong key={i}>{n.text}</strong>
        ) : (
          <span key={i}>{n.text}</span>
        )
      )}
    </>
  );
}

export function PluginBlocks({
  blocks,
  headingLevel = 3,
}: {
  blocks: Block[];
  headingLevel?: 3 | 4;
}) {
  const H = `h${headingLevel}` as 'h3' | 'h4';
  return (
    <>
      {blocks.map((b, i) =>
        b.type === 'heading' ? (
          <H key={i}>{b.text}</H>
        ) : b.type === 'list' ? (
          <ul key={i}>
            {b.items.map((item, j) => (
              <li key={j}>
                <Inline nodes={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline nodes={b.inline} />
          </p>
        )
      )}
    </>
  );
}

export function PluginProse({ text, headingLevel }: { text: string; headingLevel?: 3 | 4 }) {
  return (
    <div className="prose">
      <PluginBlocks blocks={parseReadme(text)} headingLevel={headingLevel} />
    </div>
  );
}
