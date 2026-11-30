/* Silueta & Stylo · page behaviour (no dependencies) */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/573160432261?text=';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- videos: lazy src, play in view, stop after 3 loops (WCAG 2.2.2) ---------- */
  const loadVideo = (v) => { if (!v.src && v.dataset.src) { v.src = v.dataset.src; } };
  const playVideo = (v) => {
    if (reduce) return;
    loadVideo(v);
    if ((v._plays || 0) >= 3) return;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
  };
  $$('video').forEach((v) => {
    v.removeAttribute('loop');
    v.addEventListener('ended', () => { v._plays = (v._plays || 0) + 1; if (v._plays < 3) { v.currentTime = 0; playVideo(v); } });
  });
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (v.closest('.hero')) return; // hero videos follow the stage
    if (e.isIntersecting) playVideo(v); else v.pause();
  }), { threshold: 0.35 });
  $$('video').forEach((v) => vio.observe(v));

  /* ---------- hero stages ---------- */
  const hero = $('.hero');
  const frames = $$('.hero__frame video');
  let stage = -1;
  const setStage = (s) => {
    if (s === stage) return;
    stage = s;
    hero.dataset.stage = String(s);
    frames.forEach((v, i) => {
      if (i + 1 === s) { v._plays = 0; playVideo(v); } else if (!v.paused) v.pause();
      if (i + 1 === s + 1) { loadVideo(v); v.preload = 'auto'; } // warm the next one
    });
  };
  const heroProgress = () => {
    const dist = hero.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, (scrollY - hero.offsetTop) / Math.max(1, dist)));
    return p;
  };
  const updateHero = () => {
    if (reduce) { setStage(0); return; }
    const p = heroProgress();
    setStage(p < 0.18 ? 0 : p < 0.5 ? 1 : p < 0.82 ? 2 : 3);
  };

  /* ---------- bar theme follows the section under it ---------- */
  const bar = $('.bar');
  const themes = [
    ['.hero', () => (stage > 0 ? 'dark' : 'pink')], ['.years', 'paper'], ['.map', 'pinkfield'], ['.tech', 'paper'],
    ['.spa', 'wine'], ['.team', 'blush'], ['.voices', 'magenta'], ['.visit', 'paper'], ['.faq', 'blush'], ['.foot', 'ink'],
  ].map(([s, t]) => [$(s), t]);
  const updateBar = () => {
    const y = 36;
    for (const [el, t] of themes) {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { bar.dataset.theme = typeof t === 'function' ? t() : t; return; }
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateHero(); updateBar(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  updateHero(); updateBar();
  const ready = () => hero.classList.add('is-ready');
  const g = $('.hero__gloria');
  if (g.complete) requestAnimationFrame(() => setTimeout(ready, 60)); else { g.addEventListener('load', ready); setTimeout(ready, 1200); }

  /* ---------- reveals ---------- */
  $$('section, footer').forEach((sec) => $$('.rv', sec).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 6))));
  const rio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.rv').forEach((el) => rio.observe(el));

  /* ---------- the silhouette draws itself (brush strokes as a mask) ---------- */
  const strokes = $$('.fstrokes path');
  strokes.forEach((p) => { p.style.strokeDasharray = '1'; p.style.strokeDashoffset = reduce ? '0' : '1'; });
  const drawFigure = () => {
    if (reduce) return;
    const lens = (window.SILUETA && SILUETA.strokes.map((s) => s.len)) || strokes.map(() => 1);
    const total = lens.reduce((a, b) => a + b, 0);
    let t = 0;
    strokes.forEach((p, i) => {
      const d = Math.max(160, 2400 * lens[i] / total);
      p.animate([{ strokeDashoffset: 1, strokeOpacity: 0 }, { strokeDashoffset: 1, strokeOpacity: 1, offset: 0.02 }, { strokeDashoffset: 0, strokeOpacity: 1 }],
        { duration: d, delay: t, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      t += d * 0.82;
    });
  };
  const fig = $('.map__fig');
  if (fig) {
    const fio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { drawFigure(); fio.disconnect(); } }), { threshold: 0.3 });
    fio.observe(fig);
  }

  /* ---------- live thing: zone map → treatments → WhatsApp ---------- */
  const ZONES = {
    rostro: { name: 'Rostro', pic: 'z-rostro', alt: 'Masaje facial al final de un Hydrafacial en cabina', items: [
      ['Bótox', 'Suaviza las líneas de expresión de frente, entrecejo y patas de gallo.', 'Se repite cada 3 a 4 meses'],
      ['Ácido hialurónico', 'Labios, ojeras, rinomodelación, marcación mandibular y full face.', 'Retoque cada 6 a 12 meses, solo si hace falta'],
      ['Hydrafacial', 'Limpieza facial profunda: limpia, extrae e hidrata.', 'Cada 4 a 6 semanas'],
      ['Morpheus8', 'Radiofrecuencia con microagujas para firmeza, poros, textura y cicatrices de acné.', '1 a 3 sesiones, cada 4 a 6 semanas'],
      ['Sculptra y Radiesse', 'Bioestimuladores que activan tu propio colágeno.', 'Radiesse: revisión a los 12 a 18 meses'],
      ['Láser CO2, IPL y PDRN', 'Manchas, poros dilatados, cicatrices de acné y piel apagada.', ''],
    ] },
    cuello: { name: 'Cuello y papada', pic: 'z-cuello', alt: 'Endolifting en la línea mandibular', items: [
      ['Endolifting', 'Microfibra láser bajo la piel que contrae y estimula colágeno, sin incisiones.', ''],
      ['Ultherapy 12D', 'Ultrasonido focalizado: efecto lifting progresivo en papada, óvalo y cuello.', 'Sin incapacidad'],
      ['Hilos tensores 6D', 'Soporte inmediato y más colágeno con el paso de las semanas.', ''],
      ['Morpheus8', 'Firmeza y textura en cuello y papada.', '1 a 3 sesiones, cada 4 a 6 semanas'],
    ] },
    brazos: { name: 'Brazos y axilas', pic: 'z-brazos', alt: 'Sesión de depilación con láser diodo', items: [
      ['Depilación láser diodo', 'Axilas y brazos, con gel frío para una sesión más cómoda.', 'Cada 4 a 8 semanas'],
      ['Criolipólisis', 'Frío controlado para la grasa localizada, sin bisturí ni anestesia.', 'Sesiones de 35 a 60 minutos'],
      ['Tensamax', 'Radiofrecuencia para la flacidez del brazo.', ''],
    ] },
    abdomen: { name: 'Abdomen y cintura', pic: 'z-abdomen', alt: 'Pantalla del Tensamax junto a la camilla', items: [
      ['Lipoescultura sin bisturí', 'Hidrolipoclasia, criolipólisis, lipoláser y cavitación en un mismo plan.', ''],
      ['Criolipólisis', 'Frío controlado para la grasa localizada; vuelves a tu día enseguida.', 'Sesiones de 35 a 60 minutos'],
      ['Tensamax', 'Calor controlado que estimula colágeno y mejora la firmeza.', ''],
      ['Emsculpt', 'Tonifica el abdomen con estimulación muscular.', ''],
      ['Morpheus8 corporal', 'Flacidez y textura de la piel del abdomen.', '1 a 3 sesiones, cada 4 a 6 semanas'],
    ] },
    gluteos: { name: 'Glúteos', pic: 'z-gluteos', alt: 'Emsculpt en glúteos con la toalla de Silueta & Stylo', items: [
      ['Emsculpt', 'Tonifica y levanta con contracciones musculares.', ''],
      ['Ácido hialurónico en glúteos', 'Proyección y contorno según tu anatomía y tus objetivos.', ''],
      ['Plasma en glúteos', 'Mejora la calidad de la piel: más firme y luminosa.', ''],
      ['Paquete anticelulitis', 'Emsculpt, reafirmante, Tensamax y carboxiterapia.', ''],
    ] },
    piernas: { name: 'Piernas', pic: 'z-piernas', alt: 'Gel frío en las piernas antes de la depilación láser', items: [
      ['Depilación láser diodo', 'Sesiones rápidas, cómodas y seguras.', 'Cada 4 a 8 semanas'],
      ['Anticelulitis', 'Carboxiterapia, Tensamax y masajes reductores.', ''],
      ['Endolifting', 'También en zonas del cuerpo con flacidez.', ''],
    ] },
  };
  const tabs = $$('.zone');
  const panel = $('#zone-panel');
  const figWrap = $('.map__fig');
  let zone = 'rostro';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const waZone = () => {
    const z = ZONES[zone];
    const picked = $$('input:checked', panel).map((i) => i.value);
    let msg = `Hola Silueta & Stylo, quiero una valoración para ${z.name.toLowerCase()}.`;
    if (picked.length) msg += ` Me interesa: ${picked.length > 1 ? picked.slice(0, -1).join(', ') + ' y ' + picked.at(-1) : picked[0]}.`;
    msg += ' ¿Qué día tienen cita?';
    const a = $('.panel__cta', panel);
    a.href = WA + encodeURIComponent(msg);
    a.textContent = picked.length ? `Pedir valoración (${picked.length})` : `Pedir valoración para ${z.name.toLowerCase()}`;
  };
  const renderZone = (z, focus) => {
    zone = z;
    const d = ZONES[z];
    tabs.forEach((t) => { const on = t.dataset.zone === z; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    figWrap.dataset.zone = z;
    panel.setAttribute('aria-labelledby', 'tab-' + z);
    panel.classList.add('is-swapping');
    setTimeout(() => {
      $('.panel__pic img', panel).src = `assets/img/${d.pic}.webp`;
      $('.panel__pic img', panel).alt = d.alt;
      $('.panel__title', panel).textContent = d.name;
      $('.treats', panel).innerHTML = d.items.map(([n, ds, f]) => `<li><label><input type="checkbox" value="${esc(n)}"><span class="t-name">${esc(n)}</span><span class="t-desc">${esc(ds)}</span>${f ? `<span class="t-freq">${esc(f)}</span>` : ''}</label></li>`).join('');
      waZone();
      panel.classList.remove('is-swapping');
    }, reduce ? 0 : 220);
  };
  if (panel) {
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => renderZone(t.dataset.zone));
      t.addEventListener('keydown', (e) => {
        const k = e.key;
        let j = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
        if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') j = 0;
        if (k === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); renderZone(tabs[j].dataset.zone, true); }
      });
    });
    $$('.zband').forEach((b) => b.addEventListener('click', () => renderZone(b.dataset.zone)));
    panel.addEventListener('change', waZone);
    renderZone('rostro');
  }

  /* ---------- technology tabs ---------- */
  const TECH = {
    ultherapy: ['Ultherapy 12D', 'Ultrasonido focalizado que llega a las capas profundas de la piel y estimula tu propio colágeno. Efecto lifting progresivo en rostro, papada y cuello, sin cirugía y sin incapacidad: retomas tu rutina el mismo día.', 'Para rostro, papada y cuello'],
    morpheus: ['Morpheus8', 'Radiofrecuencia con microagujas: llega a capas profundas y genera calor controlado que estimula colágeno y elastina. Mejora firmeza, textura, poros, líneas de expresión y cicatrices de acné.', 'Para rostro, cuello y abdomen. De 1 a 3 sesiones'],
    endolifting: ['Endolifting', 'Una microfibra láser que actúa bajo la piel: contrae los tejidos de inmediato y estimula colágeno durante los meses siguientes, sin incisiones.', 'Para óvalo facial, papada y zonas del cuerpo'],
    hilos: ['Hilos tensores 6D', 'Hilos que se colocan bajo la piel para dar soporte y estimular colágeno. Los combinamos con Morpheus8 para la flacidez de rostro y abdomen.', 'Para rostro, cuello y abdomen'],
    hydrafacial: ['Hydrafacial', 'Limpieza facial profunda en pasos: limpia, extrae e hidrata, con un glow que se nota desde la primera sesión.', 'Para el rostro. Cada 4 a 6 semanas'],
    laser: ['Láser diodo', 'La luz actúa sobre el folículo y disminuye el crecimiento del vello sesión a sesión. Usamos gel frío para que la sesión sea más cómoda.', 'Axilas, piernas y otras zonas. Cada 4 a 8 semanas'],
    tensamax: ['Tensamax', 'Radiofrecuencia que genera calor controlado bajo la piel para estimular colágeno y mejorar la firmeza, sin cirugía.', 'Para abdomen, brazos, piernas y rostro'],
    emsculpt: ['Emsculpt', 'Estimulación muscular que tonifica abdomen y glúteos. La combinamos con lipoláser y Tensamax según tu valoración.', 'Para abdomen y glúteos'],
  };
  const ttabs = $$('.tabs button');
  const tinfo = $('.tech__info');
  const tvid = $('.tech__plate video');
  const tAsk = $('.tech__acts .cell--ink');
  const setTech = (k, focus) => {
    const [name, desc, forw] = TECH[k];
    ttabs.forEach((b) => { const on = b.dataset.t === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    tinfo.classList.add('is-swapping');
    setTimeout(() => {
      $('.tech__name', tinfo).textContent = name;
      $('.tech__desc', tinfo).textContent = desc;
      $('.tech__for', tinfo).textContent = forw;
      tinfo.classList.remove('is-swapping');
    }, reduce ? 0 : 200);
    tvid.poster = `assets/img/t-${k}-poster.jpg`;
    tvid.dataset.src = `assets/video/t-${k}.mp4`;
    tvid.removeAttribute('src');
    tvid.src = tvid.dataset.src;
    tvid.setAttribute('aria-label', `${name} en cabina`);
    tvid._plays = 0;
    playVideo(tvid);
    tAsk.textContent = `Preguntar por ${name}`;
    tAsk.href = WA + encodeURIComponent(`Hola Silueta & Stylo, quiero saber más de ${name}.`);
  };
  ttabs.forEach((b, i) => {
    b.addEventListener('click', () => setTech(b.dataset.t));
    b.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % ttabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + ttabs.length) % ttabs.length;
      if (j !== null) { e.preventDefault(); setTech(ttabs[j].dataset.t, true); }
    });
  });
  if (tAsk) tAsk.href = WA + encodeURIComponent('Hola Silueta & Stylo, quiero saber más de Ultherapy 12D.');

  /* ---------- marquee: duplicate rows for a seamless loop ---------- */
  $$('.marquee__row').forEach((r) => { r.innerHTML += r.innerHTML.replace(/<li>/g, '<li aria-hidden="true">'); });
})();
