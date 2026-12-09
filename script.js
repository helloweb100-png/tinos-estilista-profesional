/* Tino's · «El Filo desde 1985» — script principal.
   Todo el contenido es visible sin JS; aquí solo se mejora. */
(function () {
  'use strict';

  /* ====== Número de WhatsApp (único lugar donde vive) ====== */
  const WHATSAPP = '524831271916';

  const d = document, root = d.documentElement;
  const $ = (s, c) => (c || d).querySelector(s);
  const $$ = (s, c) => Array.from((c || d).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const RM = root.classList.contains('rm');
  const FINE = window.matchMedia('(pointer: fine)').matches;
  const ANIO = new Date().getFullYear();
  const ANOS = ANIO - 1985;

  /* ====== WhatsApp ====== */
  function waURL(texto) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
  }
  function abrirWA(texto) {
    if (!WHATSAPP) return;
    window.open(waURL(texto), '_blank', 'noopener');
  }
  if (!WHATSAPP) {
    $$('[data-wa]').forEach(el => { el.hidden = true; });
    const env = $('#enviar'); if (env) env.hidden = true;
    const nf = $('.nota-f'); if (nf) nf.hidden = true;
  } else {
    $$('[data-wa]').forEach(el => {
      el.setAttribute('href', waURL(el.dataset.wa));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    });
  }

  /* ====== Tijeras SVG inyectadas ====== */
  function tijeras(modo) {
    const gran = modo === 'gran';
    const fill = gran ? 'none' : 'url(#gPlata)';
    const A = 'M200 200 L376 112 L380 122 L212 214Z', B = 'M200 200 L376 288 L380 278 L212 186Z';
    const brillo = modo === 'corte' || modo === 'est' || gran ? '' : '';
    return '<svg class="tj' + (modo === 'corte' ? ' corte-chico cortando' : '') + '" viewBox="0 0 400 400" aria-hidden="true" focusable="false">' +
      '<g class="hoja ha"><path d="' + A + '" fill="' + fill + '"/><path d="M200 200 L128 276" fill="none" stroke="' + (gran ? 'currentColor' : 'url(#gPlata)') + '" stroke-width="14" stroke-linecap="round"/><circle cx="104" cy="300" r="30" fill="none" stroke="' + (gran ? 'currentColor' : 'url(#gPlata)') + '" stroke-width="12"/></g>' +
      '<g class="hoja hb"><path d="' + B + '" fill="' + fill + '"/><path d="M200 200 L128 124" fill="none" stroke="' + (gran ? 'currentColor' : 'url(#gPlata)') + '" stroke-width="14" stroke-linecap="round"/><circle cx="104" cy="100" r="30" fill="none" stroke="' + (gran ? 'currentColor' : 'url(#gPlata)') + '" stroke-width="12"/></g>' +
      '<circle class="perno" cx="200" cy="200" r="9" fill="#F2C45A"/>' + brillo + '</svg>';
  }
  $$('[data-tj]').forEach(el => {
    const m = el.dataset.tj || 'est';
    el.innerHTML = tijeras(m);
    el.dataset.tj = m;
    if (m === 'est') { const s = $('svg', el); s.style.setProperty('--x', '8'); }
  });

  /* ====== Año en el pie ====== */
  const an = $('#anio'); if (an) an.textContent = ANIO;
  const anN = $('#anosN'); if (anN) anN.textContent = ANOS;

  /* ====== Cargador ====== */
  const carg = $('#cargador');
  let cargListo = false;
  function terminarCarga() {
    if (cargListo) return; cargListo = true;
    root.classList.add('listo');
    if (carg) setTimeout(() => carg.remove(), 800);
  }
  if (carg) {
    const cA = $('#cargAnio');
    const dur = RM ? 0 : 1500, t0 = performance.now();
    (function cuenta(t) {
      const p = clamp((t - t0) / dur, 0, 1);
      if (cA) cA.textContent = Math.round(lerp(1985, ANIO, dur ? easeOutExpo(p) : 1));
      if (p < 1) requestAnimationFrame(cuenta);
    })(t0);
    setTimeout(() => {
      carg.style.animation = 'none';
      carg.classList.add('abrir');
      setTimeout(terminarCarga, 380);
    }, RM ? 500 : 1700);
    setTimeout(terminarCarga, 2400);
  } else { root.classList.add('listo'); }

  /* ====== Lenis (opcional) ====== */
  let lenis = null;
  function iniciarLenis() {
    if (lenis || !window.Lenis || !FINE || RM) return;
    try {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    } catch (e) { lenis = null; }
  }
  window.addEventListener('load', iniciarLenis);
  iniciarLenis();

  /* ====== Navegación ancla ====== */
  function irA(sel) {
    const el = sel === '#top' ? d.body : $(sel);
    if (!el) return;
    if (lenis) lenis.scrollTo(sel === '#top' ? 0 : el, { offset: -10 });
    else if (sel === '#top') window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }
  d.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.dataset.wa && WHATSAPP) {
      e.preventDefault();
      abrirWA(a.dataset.wa);
      return;
    }
    const h = a.getAttribute('href');
    if (h && h.charAt(0) === '#' && h.length > 1) {
      e.preventDefault();
      cerrarMenu();
      irA(h);
    }
  });

  /* ====== Menú móvil ====== */
  const burger = $('#burger'), menu = $('#menu');
  function cerrarMenu() {
    if (!menu) return;
    menu.classList.remove('abierto'); menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú');
    d.body.classList.remove('menu-abierto');
  }
  if (burger) burger.addEventListener('click', () => {
    const abrir = burger.getAttribute('aria-expanded') !== 'true';
    menu.classList.toggle('abierto', abrir);
    menu.setAttribute('aria-hidden', String(!abrir));
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    d.body.classList.toggle('menu-abierto', abrir);
  });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });

  /* ====== Manifiesto: palabras ====== */
  const manTxt = $('#manTxt');
  const CLAVES = ['oficio', 'años', 'manos', '1985:'];
  let palabras = [];
  if (manTxt) {
    const partes = manTxt.textContent.trim().split(/\s+/);
    manTxt.setAttribute('aria-label', manTxt.textContent.trim());
    manTxt.innerHTML = partes.map(w => {
      const k = CLAVES.some(c => w.toLowerCase().replace(/[.,]/g, '') === c.replace(':', '') || w.toLowerCase().startsWith(c));
      return '<span class="w' + (k ? ' k' : '') + '" aria-hidden="true">' + w + '</span>';
    }).join(' ');
    palabras = $$('.w', manTxt);
  }

  /* ====== Odómetro ====== */
  const odo = $('#odo');
  let cols = [];
  if (odo && !RM) {
    odo.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const col = d.createElement('span'); col.className = 'col'; col.setAttribute('aria-hidden', 'true');
      const rod = d.createElement('span'); rod.className = 'rodillo';
      let h = ''; for (let n = 0; n <= 10; n++) h += '<span class="d">' + (n % 10) + '</span>';
      rod.innerHTML = h; col.appendChild(rod); odo.appendChild(col); cols.push(rod);
    }
  } else if (odo) { odo.innerHTML = '<span class="odo-fb">' + ANIO + '</span>'; }
  function setOdo(v, fill) {
    for (let i = 0; i < 4; i++) {
      const k = 3 - i, x = v / Math.pow(10, k), dd = Math.floor(x), f = x - dd;
      let c = dd % 10;
      if (k === 0) c = (v % 10);
      else if (f > .9) c += (f - .9) * 10;
      cols[i].style.setProperty('--c', c.toFixed(3));
      $$('.d', cols[i]).forEach(s => s.style.setProperty('--fill', fill + '%'));
    }
  }

  /* Línea de tiempo */
  const ltM = $('#ltMarcas');
  if (ltM) {
    let h = '';
    for (let y = 1985; y <= ANIO; y += 5) h += '<span style="left:' + ((y - 1985) / ANOS * 100).toFixed(2) + '%">' + y + '</span>';
    if ((ANIO - 1985) % 5 !== 0) h += '<span style="left:100%">' + ANIO + '</span>';
    ltM.innerHTML = h;
  }
  /* Destellos del legado */
  const lc = $('#legChispas');
  if (lc) {
    let h = '';
    for (let i = 0; i < 30; i++) {
      h += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;animation-duration:' + (2 + Math.random() * 3).toFixed(1) + 's"></span>';
    }
    lc.innerHTML = h;
  }

  /* ====== Partículas del hero ====== */
  const cv = $('#particulas'), hero = $('#inicio');
  let pOn = true;
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, esc = 200;
    const N = window.innerWidth >= 1024 ? 90 : 45;
    const arcs = [{ a: 1.0, b: .5 }, { a: .8, b: .36 }, { a: 1.18, b: .64 }];
    const parts = [];
    for (let i = 0; i < N; i++) {
      parts.push({ arc: i % 3, th: Math.random() * 6.283, sp: (.0016 + Math.random() * .0034) * (i % 2 ? 1 : -1), j: (Math.random() - .5) * .16, r: .6 + Math.random() * 1.8, star: Math.random() < .22, ph: Math.random() * 6.283, ox: 0, oy: 0 });
    }
    const ptr = { x: -999, y: -999 };
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const e = $('#escena');
      if (e) { const er = e.getBoundingClientRect(); cx = er.left - r.left + er.width / 2; cy = er.top - r.top + er.height / 2; esc = er.width; }
      else { cx = W * .7; cy = H * .4; esc = Math.min(W, H) * .6; }
    }
    function pos(p, t) {
      const A = arcs[p.arc], ang = -18 * Math.PI / 180;
      const x = Math.cos(p.th) * esc * .5 * A.a * (1 + p.j), y = Math.sin(p.th) * esc * .5 * A.b * (1 + p.j);
      return [cx + x * Math.cos(ang) - y * Math.sin(ang), cy + x * Math.sin(ang) + y * Math.cos(ang)];
    }
    function pinta(t, avanza) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,' + (avanza ? .14 : 1) + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        if (avanza) p.th += p.sp;
        let [x, y] = pos(p, t);
        const dx = x + p.ox - ptr.x, dy = y + p.oy - ptr.y, dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0) { const f = (110 - dist) / 110; p.ox += dx / dist * f * 3; p.oy += dy / dist * f * 3; }
        p.ox *= .93; p.oy *= .93;
        x += p.ox; y += p.oy;
        const tw = .55 + .45 * Math.sin(t * .003 + p.ph);
        if (p.star) {
          const s = 5 + p.r * 3 * tw;
          ctx.strokeStyle = 'rgba(251,227,161,' + (.5 + .5 * tw) + ')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); ctx.stroke();
        }
        ctx.fillStyle = 'rgba(242,196,90,' + (.55 * tw + .2) + ')';
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
      }
    }
    let raf = 0, vis = true;
    function loop(t) { if (!vis || d.hidden) { raf = 0; return; } pinta(t, true); raf = requestAnimationFrame(loop); }
    function arranca() { if (!raf && !RM) raf = requestAnimationFrame(loop); }
    medir();
    if (RM) pinta(0, false);
    window.addEventListener('resize', () => { medir(); if (RM) pinta(0, false); });
    window.addEventListener('load', medir);
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { ptr.x = ptr.y = -999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { vis = es[0].isIntersecting; pOn = vis; if (vis) arranca(); }, { threshold: 0 }).observe(hero);
    }
    d.addEventListener('visibilitychange', () => { if (!d.hidden) arranca(); });
    arranca();
  }

  /* ====== Inclinación 3D de la escena ====== */
  const escena = $('#escena');
  if (escena && FINE && !RM) {
    let tx = 0, ty = 0, cxr = 0, cyr = 0, on = false;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!on) { on = true; requestAnimationFrame(tilt); }
    });
    hero.addEventListener('pointerleave', () => { tx = ty = 0; });
    function tilt() {
      cxr = lerp(cxr, tx, .08); cyr = lerp(cyr, ty, .08);
      escena.style.transform = 'rotateX(' + (-cyr * 9).toFixed(2) + 'deg) rotateY(' + (cxr * 9).toFixed(2) + 'deg)';
      if (Math.abs(cxr - tx) > .001 || Math.abs(cyr - ty) > .001) requestAnimationFrame(tilt); else on = false;
    }
  }

  /* ====== Bento: inclinación y foco ====== */
  if (FINE && !RM) {
    $$('.tilt').forEach(t => {
      t.addEventListener('pointermove', e => {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        t.style.setProperty('--mx', (px * 100) + '%'); t.style.setProperty('--my', (py * 100) + '%');
        t.style.transform = 'rotateX(' + ((.5 - py) * 14).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 14).toFixed(2) + 'deg)';
      });
      t.addEventListener('pointerleave', () => { t.style.transform = ''; });
    });
  }

  /* ====== Botones magnéticos y cursor ====== */
  if (FINE && !RM) {
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }
  const cur = $('.cursor');
  if (cur && FINE) {
    let mx = -100, my = -100, px = -100, py = -100, vivo = false;
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (!vivo) { vivo = true; cur.classList.add('on'); (function mueve() { px = lerp(px, mx, .18); py = lerp(py, my, .18); cur.style.setProperty('--cx', px.toFixed(1) + 'px'); cur.style.setProperty('--cy', py.toFixed(1) + 'px'); requestAnimationFrame(mueve); })(); }
      cur.classList.toggle('grande', !!e.target.closest('a,button,label,.mag'));
    });
    d.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }

  /* ====== Revelado: IntersectionObserver + respaldo por geometría ====== */
  const revs = $$('[data-rev]');
  function revelar(el) { el.classList.add('vis'); }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { revelar(en.target); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    revs.forEach(el => io.observe(el));
  }
  function respaldoGeo() {
    const vh = window.innerHeight;
    revs.forEach(el => {
      if (el.classList.contains('vis')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .95 && r.bottom > 0) revelar(el);
    });
  }
  setTimeout(respaldoGeo, 2000);
  setTimeout(() => revs.forEach(revelar), 7000);

  /* ====== Resaltado del enlace activo ====== */
  const navLinks = $$('.nav-esc a');
  if ('IntersectionObserver' in window && navLinks.length) {
    const mapa = {};
    navLinks.forEach(a => { mapa[a.getAttribute('href')] = a; });
    const io2 = new IntersectionObserver(es => es.forEach(en => {
      const a = mapa['#' + en.target.id];
      if (a && en.isIntersecting) { navLinks.forEach(n => n.classList.remove('act')); a.classList.add('act'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(h => { const s = $(h); if (s) io2.observe(s); });
  }

  /* ====== Video ====== */
  const vid = $('#tinosVideo'), amb = $('#vidAmb'), marco = $('#marco'), secVid = $('#video');
  let AR = 9 / 16;
  if (vid) {
    vid.addEventListener('loadedmetadata', () => {
      if (vid.videoWidth && vid.videoHeight) { AR = vid.videoWidth / vid.videoHeight; marco.style.setProperty('--ar', AR); pedir(); }
    });
    const fallo = () => secVid.classList.add('sin-video');
    vid.addEventListener('error', fallo);
    const src = vid.querySelector('source'); if (src) src.addEventListener('error', fallo);
    vid.addEventListener('timeupdate', () => { if (vid.duration) marco.style.setProperty('--vp', (vid.currentTime / vid.duration).toFixed(3)); });
    const jugar = () => { const p = vid.play(); if (p && p.catch) p.catch(() => {}); if (amb) { const q = amb.play(); if (q && q.catch) q.catch(() => {}); } };
    const parar = () => { vid.pause(); if (amb) amb.pause(); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { es[0].isIntersecting ? jugar() : parar(); }, { threshold: 0.05 }).observe(secVid);
    }
    const snd = $('#snd');
    if (snd) snd.addEventListener('click', () => {
      vid.muted = !vid.muted;
      snd.setAttribute('aria-pressed', String(!vid.muted));
      snd.setAttribute('aria-label', vid.muted ? 'Activar sonido del video' : 'Silenciar video');
      if (!vid.muted) jugar();
    });
  }

  /* ====== Oficio: pista ====== */
  const ofWrap = $('#oficio'), ofPista = $('#ofPista');
  const paneles = $$('.panel');
  const mqPin = window.matchMedia('(min-width: 1024px)');
  function marcarPaneles() {
    const vw = window.innerWidth, vh = window.innerHeight;
    paneles.forEach(p => {
      if (p.classList.contains('on')) return;
      const r = p.getBoundingClientRect();
      if (r.left < vw * .78 && r.right > vw * .22 && r.top < vh * .9 && r.bottom > vh * .1) p.classList.add('on');
    });
  }
  if (ofPista) ofPista.addEventListener('scroll', () => pedir(), { passive: true });

  /* ====== Visita ====== */
  const visL = $('#visLista'), pasos = $$('.paso');

  /* ====== Motor de scroll único ====== */
  let pendiente = false;
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(tick); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', pedir);

  const cab = $('#cab'), wf = $('#waFlot');
  const hTxt = $('.hero-txt'), hEscW = $('.hero-esc'), hImg = $('.hf-img');
  const manDec = $('#manTj'), ofTj = $('#ofTj');
  const legado = $('#legado'), legPin = $('.leg-pin'), legFondo = $('.leg-fondo'), lt = $('#lt'), hoyN = $('#anosN');
  const rielA = $('#rielA'), rielB = $('#rielB'), firma = $('#firma');
  const vidTit = $('#vidTit'), vidPie = $('#vidPie');
  const ofFill = $('#ofFill'), ofMarcas = $$('.of-marcas span');
  const pvOn = $('#pvOn');

  function progAlto(el) { // 0..1 dentro de un contenedor alto con hijo sticky
    const r = el.getBoundingClientRect(), t = r.height - window.innerHeight;
    return t > 0 ? clamp(-r.top / t, 0, 1) : (r.top < 0 ? 1 : 0);
  }
  function progPaso(el) { // 0..1 mientras la sección cruza el viewport
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    return clamp((vh - r.top) / (vh + r.height), 0, 1);
  }

  function tick() {
    pendiente = false;
    const vh = window.innerHeight, vw = window.innerWidth, sy = window.scrollY || window.pageYOffset;
    const total = Math.max(1, d.documentElement.scrollHeight - vh);
    root.style.setProperty('--sp', clamp(sy / total, 0, 1).toFixed(4));
    if (cab) cab.classList.toggle('sc', sy > 40);

    /* hero */
    if (hero) {
      const hp = clamp(sy / hero.offsetHeight, 0, 1);
      if (hp < 1 && !RM) {
        if (hEscW) hEscW.style.transform = 'translateY(' + (-6 * hp * vh / 100).toFixed(1) + 'px) scale(' + (1 + .2 * hp).toFixed(3) + ')';
        if (hEscW) hEscW.style.opacity = root.classList.contains('listo') ? (1 - .85 * hp).toFixed(3) : '';
        if (hTxt) { hTxt.style.transform = 'translateY(' + (-10 * hp * vh / 100).toFixed(1) + 'px)'; hTxt.style.opacity = (1 - 1.1 * hp).toFixed(3); }
        if (hImg) hImg.style.setProperty('--par', (sy * .3).toFixed(1));
      }
    }

    /* manifiesto */
    if (palabras.length && !RM) {
      for (const w of palabras) {
        const r = w.getBoundingClientRect();
        const o = clamp((vh * .82 - r.top) / (vh * .3), 0, 1);
        w.style.setProperty('--o', (.14 + .86 * o).toFixed(3));
      }
    }
    if (manDec) { const p = progPaso($('#manifiesto')); manDec.style.rotate = (p * 90 - 20).toFixed(1) + 'deg'; }

    /* legado */
    if (legado) {
      const p = RM ? 1 : progAlto(legado);
      const q = easeIO(clamp((p - .05) / .7, 0, 1));
      if (cols.length) setOdo(lerp(1985, ANIO, q), (q * 100).toFixed(0));
      if (lt) lt.style.setProperty('--q', q.toFixed(4));
      if (legPin) legPin.classList.toggle('fin', p >= .08);
      if (legFondo) legFondo.style.setProperty('--lp', p.toFixed(3));
      if (hoyN) hoyN.textContent = Math.round(ANOS * clamp((p - .1) / .6, 0, 1));
      if (p >= .8 && hoyN) hoyN.textContent = ANOS;
    }

    /* oficio */
    if (ofWrap && ofPista) {
      const pinned = mqPin.matches && root.classList.contains('js') && !RM;
      if (pinned) {
        const p = progAlto(ofWrap);
        const rango = Math.max(0, ofPista.scrollWidth - vw);
        ofPista.style.setProperty('--tx', (-p * rango).toFixed(1) + 'px');
        ofPista.style.setProperty('--pp', p.toFixed(3));
        if (ofFill) ofFill.parentNode.style.setProperty('--pp', p.toFixed(3));
        const idx = Math.min(3, Math.floor(p * 4 + .0001));
        ofMarcas.forEach((m, i) => m.classList.toggle('on', i === idx));
        if (ofTj) ofTj.style.setProperty('--x', (20 * (1 - p)).toFixed(2));
        if (ofTj) $('svg', ofTj).style.setProperty('--x', (20 * (1 - p)).toFixed(2));
      } else {
        ofPista.style.removeProperty('--tx');
        const sp = progPaso(ofWrap);
        if (ofTj) $('svg', ofTj).style.setProperty('--x', (20 * (1 - sp)).toFixed(2));
      }
      marcarPaneles();
    }

    /* video */
    if (secVid && marco) {
      const p = RM ? 1 : progAlto(secVid);
      const e = easeIO(clamp(p / .55, 0, 1));
      const ar = AR || .5625;
      const h0 = Math.min(vh * .46, vw * .9 / ar), w0 = h0 * ar;
      let w1 = vw, h1 = vw / ar; if (h1 > vh) { h1 = vh; w1 = vh * ar; }
      if (!RM) {
        marco.style.width = lerp(w0, w1, e).toFixed(1) + 'px';
        marco.style.height = lerp(h0, h1, e).toFixed(1) + 'px';
        marco.style.maxWidth = 'none';
        marco.style.borderRadius = lerp(28, 0, e).toFixed(1) + 'px';
      }
      if (vidTit) { const o = clamp(1 - p / .25, 0, 1); vidTit.style.opacity = o.toFixed(3); vidTit.style.transform = 'translateY(' + ((1 - o) * -30).toFixed(1) + 'px)'; }
      const pp = clamp((p - .8) / .15, 0, 1);
      if (vidPie) { vidPie.style.setProperty('--pp', pp.toFixed(3)); vidPie.classList.toggle('act', pp > .5); }
    }

    /* visita */
    if (visL) {
      const r = visL.getBoundingClientRect();
      const pf = clamp((vh * .6 - r.top) / r.height, 0, 1);
      if (pvOn) pvOn.parentNode.style.setProperty('--pf', pf.toFixed(3));
      pasos.forEach(s => { if (!s.classList.contains('on')) { const sr = s.getBoundingClientRect(); if (sr.top + sr.height / 2 < vh * .85) s.classList.add('on'); } });
    }

    /* firma */
    if (firma && rielA) {
      const p = progPaso(firma);
      const k = (p - .5) * 2 * vw * .4;
      rielA.style.setProperty('--rx', (-k).toFixed(1));
      rielB.style.setProperty('--rx', k.toFixed(1));
    }

    respaldoGeo();
  }

  /* ====== WhatsApp flotante: etiqueta ====== */
  if (wf && WHATSAPP) {
    setTimeout(() => { wf.classList.add('eti'); setTimeout(() => wf.classList.remove('eti'), 5000); }, 6000);
  }

  /* ====== Formulario ====== */
  const form = $('#form');
  if (form) {
    const inNombre = $('#nombre'), inMsg = $('#msg'), err = $('#errNombre');
    const chat = $('.tel-chat'), burbTxt = $('#burbTxt');
    function mensaje() {
      const n = inNombre.value.trim();
      const s = (form.querySelector('input[name=servicio]:checked') || {}).value;
      const c = (form.querySelector('input[name=cuando]:checked') || {}).value;
      const m = inMsg.value.trim();
      let t = 'Hola Tino\'s, soy ' + (n || '…') + '. Quiero ' + (s || 'agendar una cita') + (c ? ' para ' + c : '') + '.';
      if (m) t += ' ' + m;
      return t;
    }
    let tmr = 0;
    function actualiza() {
      if (!chat) return;
      clearTimeout(tmr);
      chat.classList.add('tipeando');
      tmr = setTimeout(() => { burbTxt.textContent = mensaje(); chat.classList.remove('tipeando'); }, 600);
    }
    ['input', 'change'].forEach(ev => form.addEventListener(ev, actualiza));
    burbTxt.textContent = mensaje();
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!inNombre.value.trim()) {
        err.textContent = 'Escribe tu nombre para armar tu mensaje.';
        inNombre.setAttribute('aria-invalid', 'true'); inNombre.focus(); return;
      }
      err.textContent = ''; inNombre.removeAttribute('aria-invalid');
      if (!WHATSAPP) return;
      abrirWA(mensaje());
      rafaga(e.submitter || $('#enviar'));
    });
    inNombre.addEventListener('input', () => { if (inNombre.value.trim()) { err.textContent = ''; inNombre.removeAttribute('aria-invalid'); } });
  }

  function rafaga(el) {
    if (RM || !el) return;
    const r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (let i = 0; i < 18; i++) {
      const s = d.createElement('span'); s.className = 'chispa-env';
      s.style.left = x0 + 'px'; s.style.top = y0 + 'px';
      d.body.appendChild(s);
      const ang = Math.random() * 6.283, dist = 60 + Math.random() * 110;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      if (window.anime) {
        window.anime({ targets: s, translateX: dx, translateY: dy, opacity: [1, 0], scale: [1, .2], duration: 900 + Math.random() * 400, easing: 'easeOutExpo', complete: () => s.remove() });
      } else {
        s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.2)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => s.remove();
      }
    }
  }

  pedir();
  setTimeout(pedir, 400);
})();
