// Animações da landing page em JavaScript puro (substitui React/framer-motion/recharts).
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Menu: rolagem suave com compensação do header e menu móvel */
  const menu = $('#mobile-menu');
  const toggle = $('[data-menu-toggle]');
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    $('[data-icon-open]', toggle).hidden = open;
    $('[data-icon-close]', toggle).hidden = !open;
  };
  toggle?.addEventListener('click', () => setMenu(menu.hidden));
  $$('a[data-scroll], a[href="#top"]').forEach((a) => a.addEventListener('click', (ev) => {
    const id = a.getAttribute('href').slice(1);
    const el = id === 'top' ? null : document.getElementById(id);
    ev.preventDefault();
    const top = el ? el.getBoundingClientRect().top + window.scrollY - 100 : 0;
    window.scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
    setMenu(false);
  }));

  /* Hero: vídeo encolhe e arredonda ao rolar, palavra gigante desce e some */
  const media = $('[data-hero-media]');
  const word = $('[data-hero-word]');
  let cur = 0, target = 0, raf = 0;
  const easeQ = (t) => t * (2 - t), easeC = (t) => 1 - Math.pow(1 - t, 3);
  const paint = (p) => {
    media.style.transform = `scale(${1 - easeQ(p) * 0.15})`;
    media.style.borderRadius = `${easeC(p) * 48}px`;
    media.style.height = `${100 - easeQ(p) * 37.5}vh`;
    word.style.transform = `translateY(${p * 150}px)`;
    word.style.opacity = String(1 - p * 0.8);
  };
  const step = () => {
    cur += (target - cur) * 0.1;
    if (Math.abs(target - cur) > 0.001) { paint(cur); raf = requestAnimationFrame(step); }
    else { cur = target; paint(cur); }
  };
  const onScroll = () => {
    target = Math.min(window.scrollY / 400, 1);
    cancelAnimationFrame(raf);
    if (reduce.matches) { cur = target; paint(cur); } else step();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Entradas ao rolar, contadores e ícones que se desenham */
  const countUp = (el) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '';
    if (reduce.matches) { el.textContent = end + suffix; return; }
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / 2000, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 4)) * end) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-visible');
      $$('[data-count]', en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.2 });
  $$('[data-reveal], [data-zoom], .draw-icon').forEach((el) => io.observe(el));
  // Hero entra logo ao carregar
  requestAnimationFrame(() => $$('#top [data-reveal]').forEach((el) => el.classList.add('is-visible')));

  /* Ticker: troca o número com animação curta */
  const setText = (el, text) => {
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
  };
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const timers = [];
  const every = (ms, fn) => timers.push([ms, fn]);

  /* Card "Property Activity": números ao vivo e barras */
  const rt = $('[data-realtime]');
  if (rt) {
    let viewers = 847, views = 3420, hi = 8;
    const bars = $$('[data-bar]', rt);
    let vals = bars.map((b) => parseFloat(b.style.height));
    const drawBars = () => {
      const max = Math.max(...vals);
      bars.forEach((b, i) => {
        b.style.height = `${(vals[i] / max) * 100}%`;
        b.style.backgroundColor = i === hi ? '#3b82f6' : vals[i] === max ? '#60a5fa' : '#e2e8f0';
      });
    };
    drawBars();
    every(2000, () => {
      viewers += rand(-3, 6); views += rand(0, 4);
      setText($('[data-live="viewers"]', rt), viewers.toLocaleString('pt-BR'));
      setText($('[data-live="views"]', rt), views.toLocaleString('pt-BR'));
    });
    every(1500, () => { hi = (hi + 1) % bars.length; drawBars(); });
    every(3000, () => { vals = vals.map((v) => Math.max(6, v + rand(-4, 4))); drawBars(); });
    every(2500, () => $$('[data-top]', rt).forEach((el) => {
      const v = Math.max(50, +el.dataset.top + rand(-10, 10)); el.dataset.top = v; setText(el, String(v));
    }));
  }

  /* Card "Rental Revenue": rosca em SVG com segmento ativo */
  const rv = $('[data-revenue]');
  if (rv) {
    const segs = $$('[data-seg]', rv), rows = $$('[data-rev-row]', rv);
    let data = [28000, 22000, 15000, 12000], active = 0;
    const draw = () => {
      const total = data.reduce((a, b) => a + b, 0), gap = 1.5;
      let off = 0;
      segs.forEach((s, i) => {
        const pct = (data[i] / total) * 100;
        s.style.strokeDasharray = `${Math.max(pct - gap, 0)} ${100 - pct + gap}`;
        s.style.strokeDashoffset = String(-off);
        s.style.opacity = i === active ? '1' : '0.6';
        s.style.filter = i === active ? `drop-shadow(0 0 3px ${s.getAttribute('stroke')})` : 'none';
        off += pct;
      });
      rows.forEach((r, i) => {
        $('[data-rev-value]', r).textContent = `$${data[i].toLocaleString('en-US')}`;
        $('[data-rev-pct]', r).textContent = `${((data[i] / total) * 100).toFixed(0)}%`;
        r.classList.toggle('bg-slate-50', i === active);
        r.style.transform = i === active ? 'scale(1.02)' : '';
      });
      setText($('[data-rev-total]', rv), `$${total.toLocaleString('en-US')}`);
      const row = rows[active], center = $('[data-rev-center]', rv);
      center.innerHTML = `<div class="flex justify-center mb-1" style="color:${segs[active].getAttribute('stroke')}">${$('[data-rev-icon]', row).innerHTML.replace('w-4 h-4', 'w-6 h-6')}</div><p class="text-xs text-slate-500">${$('[data-rev-name]', row).textContent}</p>`;
      center.classList.remove('tick'); void center.offsetWidth; center.classList.add('tick');
    };
    draw();
    every(4000, () => {
      data = data.map(() => rand(10000, 40000));
      setText($('[data-rev-growth]', rv), `+${(Math.random() * 20 + 5).toFixed(1)}%`);
      draw();
    });
    every(2000, () => { active = (active + 1) % segs.length; draw(); });
  }

  /* Faixas infinitas: imóveis e depoimentos (desacelera ou pausa no hover) */
  const marquees = $$('[data-marquee]').map((root) => {
    const track = $('[data-track]', root);
    const items = [...track.children];
    for (let k = 0; k < 2; k++) items.forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
    const m = { root, track, pos: 0, speed: +root.dataset.speed, hover: false };
    root.addEventListener('mouseenter', () => (m.hover = true));
    root.addEventListener('mouseleave', () => (m.hover = false));
    root.addEventListener('touchstart', () => (m.hover = true), { passive: true });
    root.addEventListener('touchend', () => (m.hover = false));
    return m;
  });
  let last = performance.now(), loop = 0;
  const frame = (t) => {
    const dt = Math.min(t - last, 64); last = t;
    marquees.forEach((m) => {
      const w = m.track.scrollWidth / 3;
      const sp = m.hover ? m.speed * +m.root.dataset.hoverSpeed : m.speed;
      m.pos = (m.pos + sp * (dt / 16) + w) % w;
      m.track.style.transform = `translateX(${-m.pos}px)`;
    });
    loop = requestAnimationFrame(frame);
  };

  /* Liga e desliga tudo conforme a preferência de movimento reduzido */
  let ids = [];
  const start = () => {
    stop();
    if (reduce.matches) return;
    ids = timers.map(([ms, fn]) => setInterval(fn, ms));
    last = performance.now(); loop = requestAnimationFrame(frame);
  };
  const stop = () => { ids.forEach(clearInterval); ids = []; cancelAnimationFrame(loop); };
  reduce.addEventListener('change', () => { start(); onScroll(); if (reduce.matches) marquees.forEach((m) => (m.track.style.transform = '')); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();

/* Planos: abas do celular escolhem qual coluna aparece */
(() => {
  const table = document.querySelector('[data-plan-wrap]');
  if (!table) return;
  const btns = document.querySelectorAll('[data-plan-btn]');
  btns.forEach((b) => b.addEventListener('click', () => {
    table.dataset.plan = b.dataset.planBtn;
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
})();
