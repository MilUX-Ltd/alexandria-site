import { describe, expect, it } from 'vitest';
// @ts-expect-error plain module script
import { htmlToText } from '../scripts/html-to-text.mjs';

describe('htmlToText', () => {
  it('turns the tags the library uses back into Markdown', () => {
    const html = '<h2>Head</h2><p>One <strong>bold</strong> and <a class="x x-note" href="/item/dfp-0001/" data-id="dfp-0001">a note</a>.</p><ul><li>a</li><li>b<ul><li>c</li></ul></li></ul><table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>x | y</td></tr></tbody></table><blockquote><p>Quoted &amp; kept</p></blockquote>';
    expect(htmlToText(html)).toBe('## Head\n\nOne **bold** and a note [dfp-0001].\n\n- a\n- b\n  - c\n\n| A | B |\n| --- | --- |\n| 1 | x \\| y |\n\n> Quoted & kept');
  });
});
