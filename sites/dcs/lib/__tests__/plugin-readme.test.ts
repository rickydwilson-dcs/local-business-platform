import { describe, expect, it } from 'vitest';
import { parseInline, parseReadme } from '../plugin-readme';

describe('parseInline', () => {
  it('splits code and bold from text', () => {
    expect(parseInline('Use `cpf-pim/v1` and **never** edit')).toEqual([
      { type: 'text', text: 'Use ' },
      { type: 'code', text: 'cpf-pim/v1' },
      { type: 'text', text: ' and ' },
      { type: 'strong', text: 'never' },
      { type: 'text', text: ' edit' },
    ]);
  });

  it('keeps markup-looking text as plain text (no HTML is produced)', () => {
    expect(parseInline('<script>alert(1)</script>')).toEqual([
      { type: 'text', text: '<script>alert(1)</script>' },
    ]);
  });
});

describe('parseReadme', () => {
  it('joins soft-wrapped paragraph lines', () => {
    expect(parseReadme('one\ntwo\n\nthree')).toEqual([
      { type: 'paragraph', inline: [{ type: 'text', text: 'one two' }] },
      { type: 'paragraph', inline: [{ type: 'text', text: 'three' }] },
    ]);
  });

  it('parses bullet lists with indented continuation lines', () => {
    const [block] = parseReadme('* first item\n  continues here\n* second');
    expect(block).toEqual({
      type: 'list',
      items: [
        [{ type: 'text', text: 'first item continues here' }],
        [{ type: 'text', text: 'second' }],
      ],
    });
  });

  it('parses = Heading = subheadings', () => {
    expect(parseReadme('= 1.2.0 =\n* fixed')[0]).toEqual({ type: 'heading', text: '1.2.0' });
  });

  it('handles CRLF and empty input', () => {
    expect(parseReadme('a\r\n\r\nb')).toHaveLength(2);
    expect(parseReadme('')).toEqual([]);
  });
});
