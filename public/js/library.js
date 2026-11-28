// The library list: filter by word and by kind, in the browser. No request leaves the page.
(() => {
  const q = document.getElementById('q'), count = document.getElementById('count');
  if (!q || !count) return;
  const rows = [...document.querySelectorAll('.rows li')];
  const segs = [...document.querySelectorAll('.find .seg')];
  const p = new URLSearchParams(location.search);
  for (const s of segs) if (p.get('kind') && s.dataset.kind === p.get('kind')) s.setAttribute('aria-pressed', 'true');
  if (p.get('q')) q.value = p.get('q');
  function apply() {
    const kinds = segs.filter((s) => s.getAttribute('aria-pressed') === 'true').map((s) => s.dataset.kind);
    const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const r of rows) {
      const ok = (!kinds.length || kinds.includes(r.dataset.kind)) && terms.every((t) => r.dataset.text.includes(t));
      r.hidden = !ok;
      if (ok) n++;
    }
    for (const s of document.querySelectorAll('.lib-sub')) { const live = s.querySelectorAll('li:not([hidden])').length; s.hidden = !live; s.querySelector('.n').textContent = live; }
    for (const s of document.querySelectorAll('.lib-kind')) s.hidden = !s.querySelector('li:not([hidden])');
    count.textContent = `${n} of ${rows.length} shown`;
  }
  for (const s of segs) s.addEventListener('click', () => { s.setAttribute('aria-pressed', String(s.getAttribute('aria-pressed') !== 'true')); apply(); });
  q.addEventListener('input', apply);
  apply();
})();
