// scripts/html-to-text.mjs: an item's HTML turned back into Markdown-like text
// for the connector, when the library's file gives no text.
import { describe, expect, it } from 'vitest';
import { htmlToText } from '../../scripts/html-to-text.mjs';

describe('htmlToText', () => {
  it('turns the tags the library uses back into Markdown', () => {
    const html = '<h2>Head</h2><p>One <strong>bold</strong> and <a class="x x-note" href="/item/dfp-0001/" data-id="dfp-0001">a note</a>.</p><ul><li>a</li><li>b<ul><li>c</li></ul></li></ul><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>x | y</td></tr></tbody></table><blockquote><p>Quoted &amp; kept</p></blockquote>';
    expect(htmlToText(html)).toBe('## Head\n\nOne **bold** and a note [dfp-0001].\n\n- a\n- b\n  - c\n\n| A | B |\n| --- | --- |\n| 1 | x \\| y |\n\n> Quoted & kept');
  });

  it('numbers ordered lists and keeps code blocks as written', () => {
    expect(htmlToText('<ol><li>First</li><li>Second</li></ol>')).toBe('1. First\n2. Second');
    expect(htmlToText('<pre><code>a &lt; b\nrun --all\n</code></pre>')).toBe('```\na < b\nrun --all\n```');
  });

  it('keeps web links, drops site-relative ones, and marks check boxes', () => {
    expect(htmlToText('<p><a href="https://example.org/x">Source</a> and <a href="/browse/">the list</a>.</p>')).toBe('[Source](https://example.org/x) and the list.');
    expect(htmlToText('<ul><li><input type="checkbox" checked disabled> done</li><li><input type="checkbox" disabled> to do</li></ul>')).toBe('- [x] done\n- [ ] to do');
  });

  it('decodes entities, emphasis, inline code and rules', () => {
    expect(htmlToText('<p>&#8220;Quote&#x201D; <em>soft</em> <code>x</code></p><hr><p>after&nbsp;it</p>')).toBe('“Quote” *soft* `x`\n\n---\n\nafter it');
  });

  it('returns nothing for markup with no blocks it knows', () => {
    expect(htmlToText('<div><span>loose</span></div>')).toBe('');
    expect(htmlToText('')).toBe('');
  });
});
