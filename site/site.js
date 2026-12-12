// Progressive enhancement only: the page works without it. No analytics, no network calls.
(() => {
  const strip = document.querySelector('.strip');
  const arrows = document.querySelector('.arrows');
  if (strip && arrows) {
    arrows.hidden = false;
    arrows.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dir]');
      if (btn) strip.scrollBy({ left: Number(btn.dataset.dir) * 496, behavior: 'smooth' });
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!motion.matches) {
      const originals = [...strip.children];
      const cloneSet = () => originals.map((item) => {
        const clone = item.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        clone.querySelectorAll('img').forEach((img) => { img.alt = ''; });
        return clone;
      });
      strip.prepend(...cloneSet());
      strip.append(...cloneSet());
      strip.classList.add('is-looping');
      let span = 0, position = 0, previous = 0, hovered = false, focused = false, paused = false, visible = false, touching = false, holdUntil = 0;
      // Touch works like hover: still while a finger is on the strip or it is still gliding, then drifting again.
      const holding = () => touching || performance.now() < holdUntil;
      const pause = document.createElement('button');
      pause.type = 'button';
      const label = () => { pause.textContent = paused ? 'Resume' : 'Pause'; pause.setAttribute('aria-label', paused ? 'Resume screenshot scrolling' : 'Pause screenshot scrolling'); };
      label();
      pause.addEventListener('click', () => { paused = !paused; label(); });
      arrows.prepend(pause);
      const measure = () => {
        span = originals[0].offsetLeft - strip.firstElementChild.offsetLeft;
        position = span;
        strip.scrollLeft = position;
      };
      measure();
      new ResizeObserver(measure).observe(strip);
      strip.addEventListener('pointerenter', () => { hovered = true; });
      strip.addEventListener('pointerleave', () => { hovered = false; });
      strip.parentElement.addEventListener('focusin', () => { focused = true; });
      strip.parentElement.addEventListener('focusout', (e) => { focused = strip.parentElement.contains(e.relatedTarget); });
      strip.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') touching = true; });
      const release = () => { if (touching) { touching = false; holdUntil = performance.now() + 2500; } };
      ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach((type) => strip.addEventListener(type, release, { passive: true }));
      strip.addEventListener('scroll', () => {
        if (holding()) holdUntil = Math.max(holdUntil, performance.now() + 2500);
        if (paused || hovered || focused || holding()) position = strip.scrollLeft;
      }, { passive: true });
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(strip);
      const frame = (time) => {
        const elapsed = previous ? Math.min(time - previous, 50) : 0;
        previous = time;
        if (visible && !document.hidden && !motion.matches && !paused && !hovered && !focused && !holding() && span) {
          // Decreasing scrollLeft makes screenshots drift gently to the right.
          position -= elapsed * .018;
          while (position < span * .5) position += span;
          while (position >= span * 1.5) position -= span;
          strip.scrollLeft = position;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }
  // Launch offer: lifetime ₹799 until 31 Dec 2026, 23:59 IST. After that the page shows ₹999 on its own.
  const offerEnd = Date.parse('2026-12-31T23:59:59+05:30');
  const count = document.querySelector('[data-count]');
  if (count) {
    const cells = ['days', 'hrs', 'min', 'sec'].map((u) => {
      const cell = document.createElement('span');
      cell.className = 'unit';
      cell.innerHTML = '<b>00</b><small>' + u + '</small>';
      count.appendChild(cell);
      return cell.firstChild;
    });
    const tick = () => {
      const left = offerEnd - Date.now();
      if (left <= 0) {
        document.body.classList.add('offer-over');
        document.querySelectorAll('[data-full]').forEach((el) => { el.hidden = false; });
        clearInterval(timer);
        return;
      }
      const s = Math.floor(left / 1000);
      [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
        .forEach((n, i) => { cells[i].textContent = String(n).padStart(2, '0'); });
      count.hidden = false;
    };
    const timer = setInterval(tick, 1000);
    tick();
  }
  // Fade blocks in as they scroll into view. Skipped when the visitor prefers reduced motion.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.band, .section, .get, .contact, .doc > h2, .card, .price-card').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); seen.observe(el); }
    });
  }
  // How it works (#mileage): interactive City/Highway split and vehicle/fuel explorer (Option A).
  const guide = document.querySelector('[data-mileage-guide]');
  if (guide) {
    const setText = (k, val) => { const el = guide.querySelector(`[data-mg="${k}"]`); if (el) el.textContent = val; };
    const setAttr = (k, attr, val) => { const el = guide.querySelector(`[data-mg="${k}"]`); if (el) el.setAttribute(attr, val); };
    const splits = {
      car: {
        cityRange: '2.5–60', hwyMin: '60+', sustainMin: '52+',
        spikeNote: 'Spikes >220 km/h & gaps >5 min ignored',
        svgThreshold: '60+ km/h · 45s+ = Highway',
        caption: 'A brief 25 s flyover sprint hits 62 km/h, but the 45 s rolling window stays below 52 km/h — so it stays City. Any distance added by hand or without GPS speed also counts as City.',
      },
      two: {
        cityRange: '2.5–50', hwyMin: '50+', sustainMin: '48+',
        spikeNote: 'Spikes >160 km/h & gaps >5 min ignored',
        svgThreshold: '50+ km/h · 45s+ = Highway',
        caption: 'A brief 25 s flyover sprint hits 52 km/h, but the 45 s rolling window stays below 48 km/h — so it stays City. Any distance added by hand or without GPS speed also counts as City.',
      },
    };
    const curves = {
      ice: {
        line: 'M 15 76 C 44 58, 82 42, 128 38 C 172 32, 204 18, 240 18 C 268 18, 288 38, 308 62',
        dots: [[35, 65], [108, 39], [224, 19], [292, 49]],
      },
      hybrid: {
        line: 'M 15 42 C 48 22, 92 20, 146 20 C 196 20, 234 24, 262 34 C 282 46, 298 62, 308 78',
        dots: [[35, 30], [105, 21], [215, 22], [292, 62]],
      },
      ev: {
        line: 'M 15 48 C 44 20, 88 16, 140 22 C 192 28, 230 42, 260 54 C 282 66, 298 78, 308 86',
        dots: [[35, 34], [105, 20], [215, 38], [292, 74]],
      },
    };
    const presets = {
      petrol_car: {
        label: 'Petrol Car · km/L', example: '14 city · 19 hwy km/L', curve: 'ice',
        szCity: '22–60', szHwy: '60–90', szFast: '90+',
        traffic: 'Creeping (<22 km/h) adds up to +20% at 10 km/h; sharp city stop-and-go adds up to +35% on top.',
        idle: 'Signals and jams lasting 25 s–8 min add idle & AC burn (~0.6–1.1 L/h). Brief <25 s stops don\'t double-bill.',
        extra: 'Wind drag rises smoothly above 90 km/h (for example, 120 km/h uses ~18% more fuel than 90 km/h).',
      },
      diesel_car: {
        label: 'Diesel Car · km/L', example: '17 city · 23 hwy km/L', curve: 'ice',
        szCity: '22–60', szHwy: '60–90', szFast: '90+',
        traffic: 'Strong low-end torque softens slow crawl (+16% at 10 km/h) and city acceleration loss.',
        idle: 'Diesel engines sip less fuel while idling in jams (~0.38–0.85 L/h depending on your city figure).',
        extra: 'Cruises efficiently up to 90 km/h; quadratic wind drag applies above 90 km/h.',
      },
      cng_car: {
        label: 'CNG Car · km/kg', example: '19 city · 26 hwy km/kg', curve: 'ice',
        szCity: '22–60', szHwy: '60–90', szFast: '90+',
        traffic: 'Uses the same city speed, crawl (+20%), and stop-and-go scaling as petrol cars.',
        idle: 'Waiting with AC burns ~0.22–0.45 kg/h for jams between 25 s and 8 min.',
        extra: 'Bi-fuel CNG starts briefly on petrol (~0.5 km, or 15% on short trips >1 km) before switching to CNG.',
      },
      hybrid_car: {
        label: 'Hybrid Car · km/L', example: '22 city · 24 hwy km/L', curve: 'hybrid',
        szCity: '22–60', szHwy: '60–90', szFast: '90+',
        traffic: 'Regenerative braking charges the battery in stop-start traffic, keeping crawl loss mild (+8% at 10 km/h).',
        idle: 'Engine switches off at traffic lights and runs briefly only to recharge (~0.15–0.28 L/h; ~0.08 L/h PHEV).',
        extra: 'Even when city mileage beats highway mileage, AutoMate scales each part against your exact two figures.',
      },
      ev_car: {
        label: 'Electric Car · km/kWh', example: '7.5 city · 6.2 hwy km/kWh', curve: 'ev',
        szCity: '22–60', szHwy: '60–78', szFast: '78+',
        traffic: 'Regen keeps acceleration efficient (low stop-go loss), while cabin AC draws +16% extra energy in 10 km/h crawl.',
        idle: 'No motor idle — only cabin AC and electronics draw ~0.9 kWh/h while waiting in jams.',
        extra: 'Expressway wind drag hits EVs earlier: quadratic drag starts at 78+ km/h with steeper range drop at 100+.',
      },
      petrol_2w: {
        label: 'Petrol Bike / Scooter · km/L', example: '42 city · 48 hwy km/L', curve: 'ice',
        szCity: '22–50', szHwy: '50–75', szFast: '75+',
        traffic: 'Lower highway threshold (50+ km/h for 45 s) fits Indian bikes and scooters; +14% crawl factor at 10 km/h.',
        idle: 'Waiting at signals (>25 s) burns a small amount (~0.15–0.30 L/h). GPS spikes >160 km/h are filtered.',
        extra: 'Open-road wind drag begins above 75 km/h.',
      },
      ev_2w: {
        label: 'Electric Scooter · km/kWh', example: '32 city · 26 hwy km/kWh', curve: 'ev',
        szCity: '22–50', szHwy: '50–60', szFast: '60+',
        traffic: 'Most efficient in city traffic (22–50 km/h), with gentle crawl (+8%) and regen smoothing.',
        idle: 'Zero idle draw (0.0 kWh/h) when stopped at signals or railway crossings.',
        extra: 'Wind drag starts at 60+ km/h (0.25× curve) to match real Indian e-scooter range at 65–80 km/h.',
      },
    };
    guide.querySelectorAll('[data-split]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = splits[btn.dataset.split];
        if (!s) return;
        guide.querySelectorAll('[data-split]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        setText('city-range', s.cityRange);
        guide.querySelectorAll('[data-mg="hwy-min"]').forEach((el) => { el.textContent = s.hwyMin; });
        setText('sustain-min', s.sustainMin);
        setText('spike-note', s.spikeNote);
        setText('svg-threshold', s.svgThreshold);
        setText('split-caption', s.caption);
      });
    });
    guide.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = presets[btn.dataset.preset];
        const c = p && curves[p.curve];
        if (!p || !c) return;
        guide.querySelectorAll('[data-preset]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        setText('example', p.example);
        setText('curve-label', p.label);
        setText('sz-city', p.szCity);
        setText('sz-hwy', p.szHwy);
        setText('sz-fast', p.szFast);
        setText('fact-traffic', p.traffic);
        setText('fact-idle', p.idle);
        setText('fact-extra', p.extra);
        setAttr('curve-line', 'd', c.line);
        setAttr('curve-fill', 'd', `${c.line} L 308 86 L 15 86 Z`);
        c.dots.forEach(([x, y], i) => {
          setAttr(`dot-${i}`, 'cx', x);
          setAttr(`dot-${i}`, 'cy', y);
        });
      });
    });
  }
})();
