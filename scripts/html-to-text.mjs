// Turns an item's rendered HTML back into Markdown-like text for the
// connector. Used only when the library's data file carries no `text` field
// for an item. It covers the tags the library's HTML uses: headings,
// paragraphs, lists, tables, quotes, code, emphasis and links.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return ENT[e.toLowerCase()] ?? m;
});

function inline(html) {
  return html
    .replace(/<input[^>]*checked[^>]*>/gi, '[x] ')
    .replace(/<input[^>]*>/gi, '[ ] ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<code>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<small>([\s\S]*?)<\/small>/gi, '($1)')
    .replace(/<a\b[^>]*data-id="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 [$1]')
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href, text) => (/^https?:/.test(href) ? `[${text}](${href})` : text))
    .replace(/<\/?[a-z][^>]*>/gi, '');
}

function table(html) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
    [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => decode(inline(c[1])).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|').trim()),
  );
  if (!rows.length) return '';
  const line = (cells) => `| ${cells.join(' | ')} |`;
  return [line(rows[0]), line(rows[0].map(() => '---')), ...rows.slice(1).map(line)].join('\n');
}

function list(html, ordered, depth = 0) {
  const out = [];
  let n = 0;
  // Top-level <li> only: nested lists are handled by the recursive call.
  const items = splitItems(html);
  for (const li of items) {
    n += 1;
    const nested = li.match(/<(ul|ol)[^>]*>[\s\S]*<\/\1>/i);
    const own = nested ? li.replace(nested[0], '') : li;
    const text = decode(inline(own.replace(/<\/?p[^>]*>/gi, ' '))).replace(/\s+/g, ' ').trim();
    out.push(`${'  '.repeat(depth)}${ordered ? `${n}.` : '-'} ${text}`);
    if (nested) out.push(list(nested[0].replace(/^<(ul|ol)[^>]*>|<\/(ul|ol)>$/gi, ''), /^<ol/i.test(nested[0]), depth + 1));
  }
  return out.join('\n');
}

function splitItems(html) {
  const items = [];
  let depth = 0, start = -1;
  for (const m of html.matchAll(/<(\/?)(li|ul|ol)\b[^>]*>/gi)) {
    const close = m[1] === '/', tag = m[2].toLowerCase();
    if (tag === 'li') {
      if (!close && depth === 0) start = m.index + m[0].length;
      if (close && depth === 0 && start >= 0) { items.push(html.slice(start, m.index)); start = -1; }
    } else depth += close ? -1 : 1;
  }
  return items;
}

export function htmlToText(html) {
  const blocks = [];
  const rx = /<(h[1-6]|p|ul|ol|table|blockquote|pre|hr)\b[^>]*>/gi;
  let m;
  while ((m = rx.exec(html))) {
    const tag = m[1].toLowerCase();
    if (tag === 'hr') { blocks.push('---'); continue; }
    // Find the matching close tag, allowing for nesting of the same tag.
    const open = new RegExp(`<${tag}\\b[^>]*>`, 'gi'), close = new RegExp(`</${tag}>`, 'gi');
    let depth = 1, at = rx.lastIndex, end = -1;
    while (depth > 0) {
      open.lastIndex = at; close.lastIndex = at;
      const o = open.exec(html), c = close.exec(html);
      if (!c) break;
      if (o && o.index < c.index) { depth += 1; at = o.index + o[0].length; } else { depth -= 1; at = c.index + c[0].length; end = c.index; }
    }
    if (end < 0) break;
    const inner = html.slice(rx.lastIndex, end);
    rx.lastIndex = at;
    if (/^h[1-6]$/.test(tag)) blocks.push(`${'#'.repeat(Number(tag[1]))} ${decode(inline(inner)).trim()}`);
    else if (tag === 'p') blocks.push(decode(inline(inner)).trim());
    else if (tag === 'ul' || tag === 'ol') blocks.push(list(inner, tag === 'ol'));
    else if (tag === 'table') blocks.push(table(inner));
    else if (tag === 'blockquote') blocks.push(htmlToText(inner).split('\n').map((l) => `> ${l}`.trimEnd()).join('\n'));
    else if (tag === 'pre') blocks.push('```\n' + decode(inner.replace(/<\/?code[^>]*>/gi, '')).replace(/\n$/, '') + '\n```');
  }
  return blocks.filter(Boolean).join('\n\n').trim();
}
