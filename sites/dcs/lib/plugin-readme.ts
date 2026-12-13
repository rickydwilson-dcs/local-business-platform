/**
 * Parser for the WordPress `readme.txt` prose the plugins repo publishes in
 * `plugins.json` (`description`, changelog `notes`).
 *
 * It returns a small typed block tree — never HTML — so the page renders it
 * through ordinary React elements and raw readme text can never reach
 * `dangerouslySetInnerHTML`. Supported: paragraphs (soft-wrapped lines are
 * joined), `* ` / `- ` bullet lists with continuation lines, `= Heading =`
 * subheadings, and inline `code` / **bold**. Anything else is plain text.
 */

export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'code'; text: string }
  | { type: 'strong'; text: string };

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; inline: InlineNode[] }
  | { type: 'list'; items: InlineNode[][] };

export function parseInline(src: string): InlineNode[] {
  const out: InlineNode[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) out.push({ type: 'text', text: src.slice(last, m.index) });
    out.push(m[1] !== undefined ? { type: 'code', text: m[1] } : { type: 'strong', text: m[2] });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ type: 'text', text: src.slice(last) });
  return out;
}

export function parseReadme(src: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: string[] | null = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: 'paragraph', inline: parseInline(para.join(' ')) });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: 'list', items: list.map(parseInline) });
    list = null;
  };

  for (const raw of src.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const bullet = /^\s*[*-]\s+(.*)$/.exec(line);
    const heading = /^=\s+(.+?)\s+=$/.exec(line);
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if (heading) {
      flushPara();
      flushList();
      blocks.push({ type: 'heading', text: heading[1] });
    } else if (bullet) {
      flushPara();
      (list ??= []).push(bullet[1].trim());
    } else if (list && /^\s+\S/.test(line)) {
      // Indented continuation of the previous bullet.
      list[list.length - 1] += ' ' + line.trim();
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return blocks;
}
