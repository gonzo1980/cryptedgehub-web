/* cryptedgehub: movimiento de la página.
   - Portada: el núcleo CEH-IA flota y emite flujos de datos hacia los cuatro módulos; cada llegada enciende el módulo.
   - Fondo: red de datos (puntos que se enlazan).
   - Aparición de bloques al hacer scroll y tarjetas que siguen al puntero.
   Con "movimiento reducido" el núcleo y los módulos se quedan quietos, pero los flujos siguen circulando. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const f = n => n.toFixed(1);
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const restart = (node, cls) => { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); };

  /* ---------- Portada: núcleo CEH-IA y flujos hacia los módulos ---------- */
  (() => {
    const svg = document.getElementById('hub');
    if (!svg) return;
    const core = svg.querySelector('#hub-core'), wires = svg.querySelector('#hub-wires'), parts = svg.querySelector('#hub-parts');
    const ping = svg.querySelector('#core-ping'), btn = document.getElementById('hub-toggle');
    // Dos disposiciones: ancha (módulos a los lados) y estrecha para móvil (módulos arriba y abajo).
    const LAYOUT = {
      wide: { vb: '0 0 560 460', side: true, c: [280, 230], m: { assistant: [100, 80], data: [460, 80], vision: [100, 380], algo: [460, 380] } },
      tall: { vb: '0 0 400 520', side: false, c: [200, 260], m: { assistant: [100, 52], data: [300, 52], vision: [100, 468], algo: [300, 468] } },
    };
    let L = null;
    const C = { bx: 280, by: 230, x: 280, y: 230 };
    const mods = Array.from(svg.querySelectorAll('.mod')).map((g, i) => ({ g, k: g.dataset.k, ph: i * 1.7, bx: 0, by: 0, x: 0, y: 0, P: null }));
    const rnd = () => Math.random();

    function particle(m, t, dir) {
      const g = el('g', { class: 'pk' + (dir < 0 ? ' in' : m.k === 'algo' ? ' star' : '') }, parts);
      return { g, tail: el('path', { class: 'tail' }, g), dot: el('circle', { r: dir < 0 ? 2.4 : 3.4, class: 'dot' }, g), t, dir, v: (dir < 0 ? .2 : .36) * (.85 + rnd() * .3) };
    }
    mods.forEach(m => {
      m.base = el('path', { class: 'wire' }, wires);
      m.flow = el('path', { class: 'flow' + (m.k === 'algo' ? ' star' : '') }, wires);
      m.parts = [0, 1, 2].map(j => particle(m, j / 3 + rnd() * .08, 1)).concat(particle(m, rnd(), -1));
    });

    function layout() {
      const w = svg.getBoundingClientRect().width;
      const want = w && w < 500 ? LAYOUT.tall : LAYOUT.wide;
      if (want === L) return;
      L = want;
      svg.setAttribute('viewBox', L.vb);
      [C.bx, C.by] = L.c;
      mods.forEach(m => { [m.bx, m.by] = L.m[m.k]; });
    }
    function geo(m) {
      const dx = m.x - C.x, dy = m.y - C.y, d = Math.hypot(dx, dy) || 1;
      const S = [C.x + dx / d * 74, C.y + dy / d * 74];
      if (L.side) {
        const E = [m.x - Math.sign(dx) * 88, m.y], mx = (S[0] + E[0]) / 2;
        return [S, [mx, S[1]], [mx, E[1]], E];
      }
      const E = [m.x, m.y - Math.sign(dy) * 28], my = (S[1] + E[1]) / 2;
      return [S, [S[0], my], [E[0], my], E];
    }
    const bz = (P, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); };
    const pathD = P => `M${f(P[0][0])} ${f(P[0][1])}C${f(P[1][0])} ${f(P[1][1])} ${f(P[2][0])} ${f(P[2][1])} ${f(P[3][0])} ${f(P[3][1])}`;

    // Parallax con el puntero (solo con movimiento completo).
    let px = 0, py = 0, tx = 0, ty = 0;
    const hero = svg.closest('.hero') || svg;
    if (!reduce) {
      hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    }

    let running = true, visible = true, raf = 0, last = 0, clock = 0;
    function frame(ts) {
      raf = 0;
      const dt = last ? Math.min(.05, (ts - last) / 1000) : 0;
      last = ts;
      clock += dt;
      const t = clock;
      if (!reduce) { px += (tx - px) * .05; py += (ty - py) * .05; }
      C.x = C.bx + (reduce ? 0 : Math.sin(t * .55) * 13 + px * 16);
      C.y = C.by + (reduce ? 0 : Math.sin(t * .8) * 9 + py * 12);
      core.setAttribute('transform', `translate(${f(C.x)} ${f(C.y)})`);
      for (const m of mods) {
        m.x = m.bx - (reduce ? 0 : px * 7);
        m.y = m.by + (reduce ? 0 : Math.sin(t * .9 + m.ph) * 5 - py * 6);
        m.g.setAttribute('transform', `translate(${f(m.x)} ${f(m.y)})`);
        const P = geo(m), D = pathD(P);
        m.base.setAttribute('d', D);
        m.flow.setAttribute('d', D);
        m.flow.style.strokeDashoffset = f(-t * 30);
        for (const p of m.parts) {
          p.t += p.v * dt;
          if (p.t >= 1) { p.t -= 1; if (p.dir > 0) restart(m.g, 'hit'); else restart(ping, 'go'); }
          const tt = p.dir > 0 ? p.t : 1 - p.t;
          const a = bz(P, tt), b = bz(P, Math.max(0, Math.min(1, tt - .08 * p.dir)));
          p.dot.setAttribute('cx', f(a[0])); p.dot.setAttribute('cy', f(a[1]));
          p.tail.setAttribute('d', `M${f(b[0])} ${f(b[1])}L${f(a[0])} ${f(a[1])}`);
          p.g.style.opacity = Math.min(1, p.t * 10, (1 - p.t) * 10).toFixed(2);
        }
      }
      if (running && visible) raf = requestAnimationFrame(frame);
    }
    function kick() { if (running && visible && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
    layout();
    frame(0);
    new ResizeObserver(() => { layout(); if (!raf) frame(last); }).observe(svg);
    new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; kick(); }).observe(svg);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; kick(); });
    if (btn) btn.addEventListener('click', () => {
      running = !running;
      btn.setAttribute('aria-pressed', String(!running));
      svg.classList.toggle('paused', !running);
      if (running) { svg.unpauseAnimations(); kick(); } else svg.pauseAnimations();
    });
  })();

  /* ---------- Fondo: red de datos ---------- */
  (() => {
    const cv = document.getElementById('bg-net');
    if (!cv) return;
    const g = cv.getContext('2d');
    let W = 0, H = 0, pts = [], col = '#0B7A73', mx = -1e4, my = -1e4, raf = 0, last = 0;
    function size() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, W * H / 18000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14 }));
      col = getComputedStyle(document.documentElement).getPropertyValue('--edge').trim() || col;
    }
    function draw(dt) {
      g.clearRect(0, 0, W, H);
      g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1;
      for (const p of pts) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        g.globalAlpha = .32; g.beginPath(); g.arc(a.x, a.y, 1.5, 0, Math.PI * 2); g.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { g.globalAlpha = (1 - d / 130) * .16; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        }
        const dm = Math.hypot(a.x - mx, a.y - my);
        if (dm < 170) { g.globalAlpha = (1 - dm / 170) * .4; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(mx, my); g.stroke(); }
      }
      g.globalAlpha = 1;
    }
    function loop(ts) {
      raf = 0;
      const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      draw(dt);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    }
    size();
    addEventListener('resize', () => { size(); if (reduce) draw(0); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { size(); if (reduce) draw(0); });
    if (reduce) { draw(0); return; }
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) { last = 0; raf = requestAnimationFrame(loop); } });
    raf = requestAnimationFrame(loop);
  })();

  /* ---------- Aparición al hacer scroll ---------- */
  (() => {
    const items = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) { items.forEach(n => n.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
    items.forEach(n => { if (n.getBoundingClientRect().top < innerHeight) n.classList.add('in'); else io.observe(n); });
  })();

  /* ---------- Tarjetas: brillo que sigue al puntero (e inclinación con movimiento completo) ---------- */
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', f(x * 100) + '%'); c.style.setProperty('--my', f(y * 100) + '%');
        if (!reduce) { c.style.setProperty('--rx', f((.5 - y) * 6) + 'deg'); c.style.setProperty('--ry', f((x - .5) * 8) + 'deg'); }
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }
})();
