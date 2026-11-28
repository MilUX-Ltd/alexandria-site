// The map: highlight an item and what it links to, and show a job's steps in
// order. Every mark is already a link, so the map works without this script.
(() => {
  const svg = document.getElementById('amap');
  const dataEl = document.getElementById('amap-data');
  if (!svg || !dataEl) return;
  const { info, routes } = JSON.parse(dataEl.textContent);
  const nodes = [...svg.querySelectorAll('.node')];
  const links = [...svg.querySelectorAll('.link')];
  const routeLayer = document.getElementById('amap-route');
  const byId = Object.fromEntries(nodes.map((n) => [n.dataset.id, n]));
  const K = { note: 'Note', method: 'Method', skill: 'Skill', role: 'Role', template: 'Template' };
  let route = null;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  function show(id) {
    const panel = document.getElementById('map-info');
    if (!panel || !id || !info[id]) return;
    const i = info[id];
    const go = el('a', 'go', 'Open it');
    go.href = `/item/${id}/`;
    const last = el('p');
    last.appendChild(go);
    panel.replaceChildren(el('p', 'mono kind', `${K[i.k]} · ${i.g}`), el('h2', '', i.t), el('p', '', i.d), last);
  }
  function focus(id) {
    if (route) return;
    for (const n of nodes) n.classList.remove('on', 'near');
    for (const l of links) l.classList.remove('on');
    if (!id) { svg.classList.remove('focus'); return; }
    svg.classList.add('focus');
    byId[id].classList.add('on');
    for (const l of links) {
      if (l.dataset.a !== id && l.dataset.b !== id) continue;
      l.classList.add('on');
      const other = byId[l.dataset.a === id ? l.dataset.b : l.dataset.a];
      if (other) other.classList.add('near');
    }
    show(id);
  }
  for (const n of nodes) {
    n.addEventListener('pointerenter', () => focus(n.dataset.id));
    n.addEventListener('focus', () => focus(n.dataset.id));
    n.addEventListener('pointerleave', () => focus(null));
    n.addEventListener('blur', () => focus(null));
  }
  function centre(n) { const b = n.querySelector('.shape').getBBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }
  function setRoute(id) {
    route = null; focus(null);
    routeLayer.replaceChildren();
    const r = routes.find((x) => x.id === id);
    if (!r) return;
    route = r; svg.classList.add('focus');
    const NS = 'http://www.w3.org/2000/svg';
    let prev = null;
    r.steps.forEach((sid, i) => {
      const n = byId[sid]; if (!n) return;
      n.classList.add('on');
      const [x, y] = centre(n);
      if (prev) {
        const p = document.createElementNS(NS, 'path'); const mx = (prev[0] + x) / 2;
        p.setAttribute('d', `M${prev[0]} ${prev[1]} C${mx} ${prev[1]} ${mx} ${y} ${x} ${y}`); p.setAttribute('class', 'link on'); routeLayer.appendChild(p);
      }
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x - 15); c.setAttribute('cy', y - 13); c.setAttribute('r', 8); c.setAttribute('class', 'step-dot'); routeLayer.appendChild(c);
      const t = document.createElementNS(NS, 'text'); t.setAttribute('x', x - 15); t.setAttribute('y', y - 9.5); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'step-n'); t.textContent = i + 1; routeLayer.appendChild(t);
      prev = [x, y];
    });
    const panel = document.getElementById('map-info');
    if (panel) {
      const ol = el('ol', 'route-steps');
      for (const sid of r.steps) {
        if (!info[sid]) continue;
        const a = el('a', 'route-skill', info[sid].t); a.href = `/item/${sid}/`;
        const div = el('div'); div.append(a, el('p', 'route-does', info[sid].d));
        const li = el('li', 'route-step'); li.appendChild(div); ol.appendChild(li);
      }
      panel.replaceChildren(el('p', 'mono kind', 'Job'), el('h2', '', r.name), ol);
    }
  }
  const segs = [...document.querySelectorAll('.seg[data-route]')];
  for (const b of segs) b.addEventListener('click', () => { for (const o of segs) o.setAttribute('aria-pressed', String(o === b)); setRoute(b.dataset.route); });
  const want = new URLSearchParams(location.search).get('job');
  if (want) { const b = segs.find((s) => s.dataset.route === want); if (b) b.click(); }
})();
