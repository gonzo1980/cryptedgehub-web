/* cryptedgehub: pestañas y demos simuladas (datos ficticios, todo se calcula en el navegador). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = document.documentElement.lang.startsWith('en');
  const LOCALE = EN ? 'en-GB' : 'es-ES';
  const PCT = EN ? '%' : ' %';
  const NS = 'http://www.w3.org/2000/svg';
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const txt = (parent, attrs, s) => { el('text', attrs, parent).textContent = s; };
  const clear = n => { while (n.firstChild) n.removeChild(n.firstChild); };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  const num = (v, d = 0) => v.toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = (v, d = 1, sign = true) => (sign && v > 0 ? '+' : '') + num(v * 100, d) + PCT;
  const sum = a => a.reduce((x, y) => x + y, 0);

  const S = EN ? {
    you: 'Customer', bot: 'CEH-IA Assistant', typing: 'Typing',
    greet: "Hi! I'm this business's virtual assistant. How can I help you?",
    qa: [
      ['Do you have an appointment free tomorrow afternoon?', 'Yes: tomorrow there are slots at 4:30 pm and 6:00 pm. Shall I book one of them for you?'],
      ['Where is my order 4512?', 'Order 4512 left the warehouse yesterday and will arrive on Thursday. I have just emailed you the tracking link.'],
      ['What is your returns policy?', 'You have 30 days from delivery. Give me your order number and I will create the return label right now.'],
      ['I want to talk to a person', 'Of course. I have opened a ticket with this conversation and someone from the team will call you first thing in the morning. You will not need to repeat anything.'],
    ],
    metric: { sales: 'Sales', orders: 'Orders', customers: 'New customers' },
    wk: 'W', anomaly: 'anomaly', today: 'today', after: '+4 weeks',
    insight: (m, ch, fc, band, wk) => `${m}: ${ch} in the last 4 weeks compared with the previous 4. Forecast for the next 4 weeks: ${fc} (±${band}).` +
      (wk ? ` Week ${wk} is flagged as an anomaly: it falls well outside the expected range.` : ' No anomalies detected.'),
    money: v => '€' + num(v),
    person: 'person', vehicle: 'vehicle', pause: 'Pause', play: 'Resume', line: 'COUNTING LINE',
    scen: { base: 'Base', rates: 'Rising rates', slow: 'Slowdown' },
    range: (a, b) => `${a} to ${b}`, sessions: '+20 sessions',
    rec: ['Increase exposure gradually', 'Hold the position and hedge part of the risk', 'Reduce exposure and strengthen hedges'],
    why: (loss, vol, n, h) => [
      `Probability of loss ${loss}: ${['below the 40% prudence threshold', 'between 40% and 55%', 'above 55%'][lvlOf(loss)]}`,
      `Simulated daily volatility: ${vol}`,
      `${n} simulated paths over ${h} sessions`,
    ],
    formErr: 'Please enter your name and a valid email address.',
    formOk: to => `Your email app will open with the message ready to send to ${to}. If it does not open, write to us at that address.`,
    subject: t => `Website enquiry: ${t}`,
    f: { name: 'Name', org: 'Organization', email: 'Email', topic: 'Interested in' },
  } : {
    you: 'Cliente', bot: 'CEH-IA Assistant', typing: 'Escribiendo',
    greet: 'Hola, soy el asistente virtual de este negocio. ¿En qué te ayudo?',
    qa: [
      ['¿Tenéis cita libre mañana por la tarde?', 'Sí: mañana hay hueco a las 16:30 y a las 18:00. ¿Te reservo una de las dos?'],
      ['¿Dónde está mi pedido 4512?', 'Tu pedido 4512 salió ayer del almacén y llegará el jueves. Te acabo de enviar el enlace de seguimiento por correo.'],
      ['¿Cuál es vuestra política de devoluciones?', 'Tienes 30 días desde la entrega. Si me das el número de pedido, te genero ahora mismo la etiqueta de devolución.'],
      ['Quiero hablar con una persona', 'Claro. He abierto una incidencia con esta conversación y una persona del equipo te llamará a primera hora. No tendrás que repetir nada.'],
    ],
    metric: { sales: 'Ventas', orders: 'Pedidos', customers: 'Clientes nuevos' },
    wk: 'S', anomaly: 'anomalía', today: 'hoy', after: '+4 semanas',
    insight: (m, ch, fc, band, wk) => `${m}: ${ch} en las últimas 4 semanas frente a las 4 anteriores. Previsión para las próximas 4 semanas: ${fc} (±${band}).` +
      (wk ? ` La semana ${wk} se marca como anomalía: queda muy fuera del rango esperado.` : ' No se detectan anomalías.'),
    money: v => num(v) + ' €',
    person: 'persona', vehicle: 'vehículo', pause: 'Pausar', play: 'Reanudar', line: 'LÍNEA DE CONTEO',
    scen: { base: 'Base', rates: 'Tipos al alza', slow: 'Desaceleración' },
    range: (a, b) => `${a} a ${b}`, sessions: '+20 sesiones',
    rec: ['Ampliar exposición de forma gradual', 'Mantener posición y cubrir parte del riesgo', 'Reducir exposición y reforzar coberturas'],
    why: (loss, vol, n, h) => [
      `Probabilidad de pérdida del ${loss}: ${['por debajo del umbral de prudencia del 40 %', 'entre el 40 % y el 55 %', 'por encima del 55 %'][lvlOf(loss)]}`,
      `Volatilidad diaria simulada: ${vol}`,
      `${n} escenarios simulados a ${h} sesiones`,
    ],
    formErr: 'Indica tu nombre y un correo electrónico válido.',
    formOk: to => `Se abrirá tu programa de correo con el mensaje listo para enviar a ${to}. Si no se abre, escríbenos directamente a esa dirección.`,
    subject: t => `Contacto web: ${t}`,
    f: { name: 'Nombre', org: 'Organización', email: 'Correo', topic: 'Interés' },
  };
  // Nivel de la recomendación de ALGO según la probabilidad de pérdida (texto formateado o número).
  let lossNow = 0;
  function lvlOf() { return lossNow < .4 ? 0 : lossNow < .55 ? 1 : 2; }

  /* ---------- Pestañas de las demos ---------- */
  const tabs = $$('[role="tab"]');
  const panelOf = t => document.getElementById(t.getAttribute('aria-controls'));
  const shown = {};
  function select(tab, focus) {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panelOf(t).hidden = !on; });
    if (focus) tab.focus();
    const k = tab.dataset.demo;
    if (shown[k]) shown[k]();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  const byName = k => tabs.find(t => t.dataset.demo === k);
  $$('[data-open]').forEach(a => a.addEventListener('click', () => { const t = byName(a.dataset.open); if (t) select(t); }));

  /* ---------- Demo ASSISTANT ---------- */
  (() => {
    const box = $('#msgs'), qs = $('#qs');
    if (!box || !qs) return;
    let busy = false;
    const asked = new Set();
    function add(who, text) {
      const m = document.createElement('div');
      m.className = 'msg ' + who;
      const body = document.createElement('span'); body.textContent = text;
      const meta = document.createElement('small'); meta.textContent = (who === 'bot' ? S.bot : S.you) + ' · 03:12';
      m.append(body, meta); box.appendChild(m); box.scrollTop = box.scrollHeight;
      return body;
    }
    function lock(on) { $$('button', qs).forEach((b, i) => { b.disabled = on || asked.has(i); }); }
    async function ask(i) {
      if (busy) return;
      busy = true; asked.add(i); lock(true);
      const [q, a] = S.qa[i];
      add('user', q);
      await sleep(400);
      const t = document.createElement('div');
      t.className = 'msg bot'; t.setAttribute('role', 'status'); t.setAttribute('aria-label', S.typing);
      t.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      box.appendChild(t); box.scrollTop = box.scrollHeight;
      await sleep(700 + a.length * 5);
      t.remove();
      const out = add('bot', reduce ? a : '');
      if (!reduce) {
        const words = a.split(' ');
        for (let w = 0; w < words.length; w++) { out.textContent += (w ? ' ' : '') + words[w]; box.scrollTop = box.scrollHeight; await sleep(38); }
      }
      busy = false; lock(false);
    }
    function reset() { asked.clear(); clear(box); add('bot', S.greet); lock(false); }
    S.qa.forEach(([q], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'q'; b.textContent = q;
      b.addEventListener('click', () => ask(i));
      qs.appendChild(b);
    });
    const r = $('#chat-reset');
    if (r) r.addEventListener('click', () => { if (!busy) reset(); });
    reset();
  })();

  /* ---------- Demo DATA ---------- */
  (() => {
    const svg = $('#data-chart');
    if (!svg) return;
    const W = 680, H = 250, M = { l: 52, r: 16, t: 16, b: 30 }, N = 12, F = 4;
    const CFG = {
      sales: { seed: 11, base: 31000, trend: .014, noise: .03, spike: [2, 1.34], money: true },
      orders: { seed: 23, base: 640, trend: .011, noise: .035, spike: [3, .68] },
      customers: { seed: 37, base: 118, trend: .022, noise: .045, spike: [1, 1.5] },
    };
    const series = c => { const r = rng(c.seed); return Array.from({ length: N }, (_, i) => {
      let v = c.base * (1 + c.trend * i) * (1 + .04 * Math.sin(i / 1.7)) * (1 + c.noise * gauss(r));
      if (i === c.spike[0]) v *= c.spike[1];
      return v;
    }); };
    function fit(ys, skip) {
      const p = ys.map((y, x) => [x, y]).filter(([x]) => x !== skip), n = p.length;
      const mx = sum(p.map(v => v[0])) / n, my = sum(p.map(v => v[1])) / n;
      const b = sum(p.map(([x, y]) => (x - mx) * (y - my))) / sum(p.map(([x]) => (x - mx) ** 2));
      const a = my - b * mx;
      const sd = Math.sqrt(sum(p.map(([x, y]) => (y - a - b * x) ** 2)) / (n - 2));
      return { a, b, sd };
    }
    const fmt = (v, c) => c.money ? S.money(Math.round(v)) : num(Math.round(v));
    const short = (v, c) => { const s = v >= 1000 ? num(v / 1000, v >= 10000 ? 0 : 1) + 'k' : num(v); return c.money ? (EN ? '€' + s : s + ' €') : s; };
    function render(key) {
      const c = CFG[key], ys = series(c);
      let f = fit(ys, -1);
      const z = ys.map((y, x) => (y - f.a - f.b * x) / f.sd);
      let an = z.reduce((m, v, i) => Math.abs(v) > Math.abs(z[m]) ? i : m, 0);
      if (Math.abs(z[an]) < 2) an = -1;
      if (an >= 0) f = fit(ys, an);
      const fc = Array.from({ length: F }, (_, k) => f.a + f.b * (N + k));
      const half = k => 1.28 * f.sd * Math.sqrt(k + 1);
      const change = sum(ys.slice(-4)) / sum(ys.slice(-8, -4)) - 1;
      const fcSum = sum(fc), fcBand = 1.28 * f.sd * Math.sqrt(F);

      $('#k1').textContent = fmt(ys[N - 1], c);
      const k2 = $('#k2'); k2.textContent = pct(change); k2.className = change >= 0 ? 'up' : 'down';
      $('#k3').textContent = fmt(fcSum, c);
      $('#insight').textContent = S.insight(S.metric[key], pct(change), fmt(fcSum, c), pct(fcBand / fcSum, 0, false), an >= 0 ? an + 1 : 0);

      clear(svg);
      const lo = Math.min(...ys, ...fc.map((v, k) => v - half(k))), hi = Math.max(...ys, ...fc.map((v, k) => v + half(k)));
      const pad = (hi - lo) * .14, y0 = Math.max(0, lo - pad), y1 = hi + pad;
      const X = i => M.l + i * (W - M.l - M.r) / (N + F - 1);
      const Y = v => M.t + (1 - (v - y0) / (y1 - y0)) * (H - M.t - M.b);
      for (let k = 0; k <= 3; k++) {
        const v = y0 + (y1 - y0) * k / 3, y = Y(v).toFixed(1);
        el('line', { x1: M.l, x2: W - M.r, y1: y, y2: y, class: 'gl' }, svg);
        txt(svg, { x: M.l - 8, y: +y + 4, 'text-anchor': 'end', class: 'ax' }, short(v, c));
      }
      for (let i = 0; i < N + F; i++) if (i % 2 === 0) txt(svg, { x: X(i), y: H - 8, 'text-anchor': 'middle', class: 'ax' }, S.wk + (i + 1));
      const xt = X(N - 1);
      el('line', { x1: xt, x2: xt, y1: M.t, y2: H - M.b, class: 'today' }, svg);
      txt(svg, { x: xt + 6, y: M.t + 10, class: 'ax' }, S.today);
      txt(svg, { x: W - M.r, y: M.t + 10, 'text-anchor': 'end', class: 'ax' }, S.after);
      const up = fc.map((v, k) => [X(N + k), Y(v + half(k))]), dn = fc.map((v, k) => [X(N + k), Y(v - half(k))]).reverse();
      const start = [xt, Y(ys[N - 1])];
      el('path', { d: 'M' + [start, ...up, ...dn].map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L') + ' Z', class: 'band' }, svg);
      el('path', { d: 'M' + [start, ...fc.map((v, k) => [X(N + k), Y(v)])].map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L'), class: 'fc' }, svg);
      el('path', { d: 'M' + ys.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' L'), class: 'hist' }, svg);
      ys.forEach((v, i) => el('circle', { cx: X(i), cy: Y(v), r: 3.2, class: 'pt' }, svg));
      if (an >= 0) {
        const ax = X(an), ay = Y(ys[an]);
        el('circle', { cx: ax, cy: ay, r: 9, class: 'an' }, svg);
        const right = ax < W - 120;
        txt(svg, { x: right ? ax + 15 : ax - 15, y: ay + 4, 'text-anchor': right ? 'start' : 'end', class: 'an-t' }, S.anomaly);
      }
      svg.setAttribute('aria-label', S.insight(S.metric[key], pct(change), fmt(fcSum, c), pct(fcBand / fcSum, 0, false), an >= 0 ? an + 1 : 0));
    }
    const btns = $$('#metric button');
    btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(b.dataset.m); }));
    render('sales');
  })();

  /* ---------- Demo VISION ---------- */
  (() => {
    const cv = $('#cam');
    if (!cv) return;
    const g = cv.getContext('2d');
    const out = { p: $('#v-p'), v: $('#v-v'), n: $('#v-n'), fps: $('#v-fps') };
    const btn = $('#v-toggle');
    const panel = cv.closest('[role="tabpanel"]');
    const r = rng(5);
    const COL = { person: '#3CCFC1', vehicle: '#F0B44C' };
    let W = 0, H = 0, objs = [], cnt = { person: 0, vehicle: 0 }, flash = 0, windows = [];
    let running = !reduce, visible = false, raf = 0, last = 0, frames = 0, fpsT = 0, spawnT = 0, primed = false;

    function size() {
      const b = cv.getBoundingClientRect();
      if (!b.width) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const k = W ? b.width / W : 1;
      W = b.width; H = b.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      objs.forEach(o => { o.x *= k; o.y *= k; o.w *= k; o.h *= k; o.vx *= k; });
      const wr = rng(9); windows = [];
      for (let x = W * .03; x < W; x += W / 13) for (let row = 0; row < 3; row++) windows.push([x, H * (.08 + row * .12), wr() < .3]);
      return true;
    }
    function make(dir, type, x) {
      const s = H / 300;
      const w = type === 'person' ? 12 * s : 66 * s, h = type === 'person' ? 32 * s : 28 * s;
      const lane = (type === 'person' ? (dir > 0 ? .875 : .985) : (dir > 0 ? .64 : .75)) * H;
      const v = (type === 'person' ? 24 + r() * 14 : 70 + r() * 55) * s * dir;
      return { type, w, h, x: x !== undefined ? x : (dir > 0 ? -w - 4 : W + 4), y: lane - h, vx: v, conf: .9 + r() * .09, counted: x !== undefined && (dir > 0 ? x > W / 2 : x < W / 2) };
    }
    function spawn() { objs.push(make(r() < .5 ? 1 : -1, r() < .55 ? 'person' : 'vehicle')); }
    function prime() { for (let i = 0; i < 6; i++) objs.push(make(r() < .5 ? 1 : -1, i % 2 ? 'person' : 'vehicle', (i + .2 + r() * .5) * W / 6.4)); primed = true; }
    // Los vehículos del mismo carril no se atraviesan: el de detrás ajusta su velocidad al de delante.
    function follow() {
      for (const dir of [1, -1]) {
        const lane = objs.filter(o => o.type === 'vehicle' && Math.sign(o.vx) === dir).sort((a, b) => dir * (b.x - a.x));
        for (let i = 1; i < lane.length; i++) {
          const lead = lane[i - 1], o = lane[i];
          const gap = dir > 0 ? lead.x - (o.x + o.w) : o.x - (lead.x + lead.w);
          if (gap < 18) {
            o.vx = dir > 0 ? Math.min(o.vx, lead.vx) : Math.max(o.vx, lead.vx);
            if (gap < 10) o.x = dir > 0 ? lead.x - o.w - 10 : lead.x + lead.w + 10;
          }
        }
      }
    }
    function step(dt) {
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = .6 + r() * 1.2; }
      const lx = W / 2;
      for (const o of objs) {
        const c0 = o.x + o.w / 2; o.x += o.vx * dt; const c1 = o.x + o.w / 2;
        if (!o.counted && (c0 - lx) * (c1 - lx) <= 0) { o.counted = true; cnt[o.type]++; flash = .3; }
        if (r() < dt * 3) o.conf = Math.min(.99, Math.max(.86, o.conf + (r() - .5) * .03));
      }
      follow();
      objs = objs.filter(o => o.x > -o.w - 10 && o.x < W + 10);
      flash = Math.max(0, flash - dt);
    }
    function rr(x, y, w, h, rad) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, rad); else g.rect(x, y, w, h); }
    function scene() {
      g.fillStyle = '#0A1416'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#0F1F23'; g.fillRect(0, 0, W, H * .5);
      windows.forEach(([x, y, lit]) => { g.fillStyle = lit ? '#2B4A50' : '#15282C'; g.fillRect(x, y, W / 22, H * .07); });
      g.fillStyle = '#142629'; g.fillRect(0, H * .5, W, H * .06);
      g.fillStyle = '#0C181B'; g.fillRect(0, H * .56, W, H * .23);
      g.strokeStyle = '#2A4248'; g.lineWidth = 2; g.setLineDash([18, 16]);
      g.beginPath(); g.moveTo(0, H * .675); g.lineTo(W, H * .675); g.stroke();
      g.fillStyle = '#142629'; g.fillRect(0, H * .79, W, H * .21);
      const lx = W / 2;
      g.setLineDash([6, 6]); g.lineWidth = flash > 0 ? 3 : 1.5;
      g.strokeStyle = flash > 0 ? 'rgba(240,180,76,.95)' : 'rgba(240,180,76,.55)';
      g.beginPath(); g.moveTo(lx, H * .5); g.lineTo(lx, H * .97); g.stroke(); g.setLineDash([]);
      g.font = `500 ${Math.max(9, Math.round(10 * H / 300))}px "IBM Plex Mono", monospace`;
      g.fillStyle = 'rgba(240,180,76,.85)'; g.textAlign = 'center'; g.fillText(S.line, lx, H * .5 - 6); g.textAlign = 'left';
    }
    function drawObj(o) {
      if (o.type === 'person') {
        g.fillStyle = '#6A8A90';
        g.beginPath(); g.arc(o.x + o.w / 2, o.y + o.w * .38, o.w * .34, 0, Math.PI * 2); g.fill();
        rr(o.x + o.w * .12, o.y + o.w * .8, o.w * .76, o.h - o.w * .8, 3); g.fill();
      } else {
        g.fillStyle = '#4F6E75'; rr(o.x, o.y + o.h * .3, o.w, o.h * .5, 5); g.fill();
        g.fillStyle = '#6A8A90'; rr(o.x + o.w * .2, o.y + o.h * .02, o.w * .52, o.h * .36, 5); g.fill();
        g.fillStyle = '#1A2C30';
        [.22, .78].forEach(p => { g.beginPath(); g.arc(o.x + o.w * p, o.y + o.h * .82, o.h * .17, 0, Math.PI * 2); g.fill(); });
      }
      const c = COL[o.type], fs = Math.max(9, Math.round(10.5 * H / 300));
      g.strokeStyle = c; g.lineWidth = 1.5; g.strokeRect(o.x - 3, o.y - 3, o.w + 6, o.h + 6);
      const label = S[o.type] + ' ' + o.conf.toFixed(2);
      g.font = `500 ${fs}px "IBM Plex Mono", monospace`;
      const tw = g.measureText(label).width + 8, th = fs + 6;
      g.fillStyle = c; g.fillRect(o.x - 3, o.y - 3 - th, tw, th);
      g.fillStyle = '#0A1416'; g.fillText(label, o.x + 1, o.y - 3 - th / 2 + fs * .36);
    }
    function draw() {
      if (!W) return;
      scene();
      objs.slice().sort((a, b) => (a.y + a.h) - (b.y + b.h)).forEach(drawObj);
      out.p.textContent = cnt.person; out.v.textContent = cnt.vehicle; out.n.textContent = objs.length;
    }
    function frame(ts) {
      raf = 0;
      if (!running || !visible) return;
      const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
      step(dt); draw();
      frames++; fpsT += dt;
      if (fpsT >= 1) { out.fps.textContent = num(frames / fpsT, 0); frames = 0; fpsT = 0; }
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (running && visible && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function wake() {
      visible = !panel.hidden && cv.getBoundingClientRect().width > 0;
      if (visible && size()) { if (!primed) prime(); draw(); }
      kick();
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting && !panel.hidden; if (visible) wake(); }).observe(cv);
    new ResizeObserver(() => { if (size()) draw(); }).observe(cv);
    shown.vision = () => requestAnimationFrame(wake);
    btn.textContent = running ? S.pause : S.play;
    btn.addEventListener('click', () => {
      running = !running; btn.textContent = running ? S.pause : S.play;
      if (!running) out.fps.textContent = '–';
      kick();
    });
  })();

  /* ---------- Demo ALGO ---------- */
  (() => {
    const svg = $('#algo-chart');
    if (!svg) return;
    const W = 680, H = 280, M = { l: 46, r: 16, t: 16, b: 30 }, HIST = 40, HZ = 20, NP = 500;
    const P = { base: { mu: .0011, sd: .011, seed: 3 }, rates: { mu: -.0001, sd: .015, seed: 4 }, slow: { mu: -.0021, sd: .019, seed: 5 } };
    const hr = rng(42), hist = [100];
    for (let i = 1; i < HIST; i++) hist.push(hist[i - 1] * Math.exp(.0007 + .009 * gauss(hr)));
    const q = (sorted, p) => { const i = (sorted.length - 1) * p, lo = Math.floor(i); return sorted[lo] + (sorted[Math.ceil(i)] - sorted[lo]) * (i - lo); };
    function sim(k) {
      const c = P[k], r = rng(c.seed), p0 = hist[HIST - 1];
      const paths = Array.from({ length: NP }, () => { const a = [p0]; for (let t = 1; t <= HZ; t++) a.push(a[t - 1] * Math.exp(c.mu - c.sd * c.sd / 2 + c.sd * gauss(r))); return a; });
      const bands = Array.from({ length: HZ + 1 }, (_, t) => { const col = paths.map(p => p[t]).sort((a, b) => a - b); return [.1, .25, .5, .75, .9].map(pp => q(col, pp)); });
      const fin = paths.map(p => p[HZ] / p0 - 1).sort((a, b) => a - b);
      return { bands, med: q(fin, .5), p10: q(fin, .1), p90: q(fin, .9), loss: fin.filter(v => v < 0).length / NP, sd: c.sd };
    }
    const LVL = ['var(--core-edge)', 'var(--core-amber)', '#F06B5F'];
    function render(k) {
      const s = sim(k);
      clear(svg);
      const all = hist.concat(...s.bands.map(b => [b[0], b[4]]));
      const lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * .08, y0 = lo - pad, y1 = hi + pad;
      const X = i => M.l + i * (W - M.l - M.r) / (HIST - 1 + HZ);
      const Y = v => M.t + (1 - (v - y0) / (y1 - y0)) * (H - M.t - M.b);
      const P2 = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
      for (let j = 0; j <= 3; j++) {
        const v = y0 + (y1 - y0) * j / 3, y = Y(v);
        el('line', { x1: M.l, x2: W - M.r, y1: y.toFixed(1), y2: y.toFixed(1), class: 'gl' }, svg);
        txt(svg, { x: M.l - 8, y: y + 4, 'text-anchor': 'end', class: 'ax' }, num(v, 0));
      }
      const xt = X(HIST - 1);
      el('line', { x1: xt, x2: xt, y1: M.t, y2: H - M.b, class: 'today' }, svg);
      txt(svg, { x: xt, y: H - 8, 'text-anchor': 'middle', class: 'ax' }, S.today);
      txt(svg, { x: W - M.r, y: H - 8, 'text-anchor': 'end', class: 'ax' }, S.sessions);
      const band = (a, b, cls) => {
        const top = s.bands.map((v, t) => P2(X(HIST - 1 + t), Y(v[a])));
        const bot = s.bands.map((v, t) => P2(X(HIST - 1 + t), Y(v[b]))).reverse();
        el('path', { d: 'M' + top.join(' L') + ' L' + bot.join(' L') + ' Z', class: cls }, svg);
      };
      band(4, 0, 'band'); band(3, 1, 'band2');
      el('path', { d: 'M' + hist.map((v, i) => P2(X(i), Y(v))).join(' L'), class: 'hist' }, svg);
      el('path', { d: 'M' + s.bands.map((v, t) => P2(X(HIST - 1 + t), Y(v[2]))).join(' L'), class: 'med' }, svg);
      el('circle', { cx: xt, cy: Y(hist[HIST - 1]), r: 4.5, class: 'end' }, svg);

      lossNow = s.loss;
      const lv = lvlOf();
      $('#b-s').textContent = S.scen[k];
      $('#b-m').textContent = pct(s.med);
      $('#b-r').textContent = S.range(pct(s.p10), pct(s.p90));
      $('#b-l').textContent = pct(s.loss, 0, false);
      const rec = $('#b-rec'); rec.textContent = S.rec[lv]; rec.style.setProperty('--lvl', LVL[lv]);
      const ul = $('#b-why'); clear(ul);
      S.why(pct(s.loss, 0, false), pct(s.sd, 1, false), NP, HZ).forEach(w => { const li = document.createElement('li'); li.textContent = w; ul.appendChild(li); });
      svg.setAttribute('aria-label', `${S.scen[k]}: ${S.rec[lv]}. ${S.why(pct(s.loss, 0, false), pct(s.sd, 1, false), NP, HZ)[0]}.`);
    }
    const btns = $$('#scen button');
    btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(b.dataset.s); }));
    render('base');
  })();

  /* ---------- Formulario de contacto (abre el correo con el mensaje preparado) ---------- */
  (() => {
    const f = $('#contact-form');
    if (!f) return;
    const msg = $('#form-msg'), to = f.dataset.to;
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => $('#' + id).value.trim();
      const name = $('#c-name'), email = $('#c-email');
      msg.hidden = false;
      if (!v('c-name') || !v('c-email') || !email.validity.valid) {
        msg.className = 'form-msg err'; msg.textContent = S.formErr;
        (v('c-name') ? email : name).focus();
        return;
      }
      const topic = v('c-topic');
      const body = [`${S.f.name}: ${v('c-name')}`, `${S.f.org}: ${v('c-org')}`, `${S.f.email}: ${v('c-email')}`, `${S.f.topic}: ${topic}`, '', v('c-msg')].join('\n');
      msg.className = 'form-msg'; msg.textContent = S.formOk(to);
      location.href = `mailto:${to}?subject=${encodeURIComponent(S.subject(topic))}&body=${encodeURIComponent(body)}`;
    });
  })();

  /* ---------- Enlace directo a una demo: #demo-assistant, #demo-data, #demo-vision, #demo-algo ---------- */
  const fromHash = () => {
    const m = /^#demo-(\w+)$/.exec(location.hash);
    const t = m && byName(m[1]);
    if (t) { select(t); document.getElementById('demos').scrollIntoView(); }
  };
  addEventListener('hashchange', fromHash);
  fromHash();
})();
