/* ==========================================================================
   CARRUSELES: YOUTUBE y SHORTS / REELS / TIKTOK
   Un solo valor `pos` controla todo: tamaño, desenfoque, altura y color de fondo.
   Fondo: negro (como el inicio) con un resplandor de UNA sola gama de color (azules)
   que va cambiando de tono al pasar de video.
   ========================================================================== */
(function () {
    'use strict';
    const roots = document.querySelectorAll('.mc[data-mc]');
    if (!roots.length) return;

    /* ---------- Configuración que puedes editar ---------- */
    const DUR = 1400;                      // duración del cambio (ms)
    const WAIT = 2000;                     // descanso entre cambios (ms)
    const RESPECT_REDUCED_MOTION = false;  // true = si el sistema pide "reducir movimiento", sin autoplay ni animación
    const PAL = [                          // UNA gama de color (azules/cian). Cámbiala aquí si quieres otra.
        { n: 'Azul eléctrico', c: [24, 88, 235] },
        { n: 'Azul cian', c: [10, 150, 205] },
        { n: 'Índigo', c: [72, 60, 215] },
        { n: 'Azul petróleo', c: [16, 125, 150] }
    ];
    const BASE = [5, 6, 13];               // negro del inicio (#05060d)
    const CAT = { youtube: 'Videos largos', shorts: 'Reels / Shorts / TikTok', comercial: 'Comercial / Promo' };

    const DATA = (typeof PORTFOLIO_DATA !== 'undefined' ? PORTFOLIO_DATA : [])
        .filter(d => d && d.thumbnail)
        .slice()
        .sort((a, b) => a.order - b.order);

    roots.forEach(root => init(root, root.getAttribute('data-mc')));

    function init(root, cat) {
        const items = DATA.filter(d => d.category === cat);
        if (items.length < 3) { root.hidden = true; return; }
        const N = items.length;
        const V = cat === 'shorts';          // tarjetas verticales para shorts
        root.classList.add('pending');
        if (V) root.classList.add('v');

        const $ = s => root.querySelector(s);
        const cardsEl = $('.mc-cards'), dots = $('.mc-dots'), drag = $('.mc-drag'), statusEl = $('.mc-status');
        const viewBtn = $('.mc-view');
        const F = { name: $('[data-f="name"]'), cat: $('[data-f="cat"]'), plat: $('[data-f="plat"]'), fmt: $('[data-f="fmt"]') };
        const mod = (a, n) => ((a % n) + n) % n;
        const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const reduce = { get matches() { return RESPECT_REDUCED_MOTION && mq.matches; } };
        const SIDE = 740 / 1240;             // escala de los videos laterales

        /* ---------- Tarjetas ---------- */
        const cards = items.map((it, i) => {
            const el = document.createElement('div');
            el.className = 'mc-card';
            const img = new Image();
            img.src = it.thumbnail;
            img.alt = '';
            img.draggable = false;
            el.appendChild(img);
            el.insertAdjacentHTML('beforeend', '<span class="mc-play"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg></span>');
            cardsEl.appendChild(el);
            return { el, img, i, o: 0 };
        });

        /* ---------- Geometría (en unidades del escenario) ---------- */
        const MODES = V ? {
            d: { fw: 1440, fh: 810, step: 300, wordTop: 159, cap: 198.5, ground: 628, dotRef: 762, blur: 4.5 },
            m: { fw: 480, fh: 740, step: 170, wordTop: 150, cap: 67.3, ground: 463, dotRef: 440, blur: 2.6 }
        } : {
            d: { fw: 1440, fh: 810, step: 776, wordTop: 159, cap: 198.5, ground: 628, dotRef: 762, blur: 4.5 },
            m: { fw: 480, fh: 720, step: 360, wordTop: 150, cap: 67.3, ground: 420.5, dotRef: 440, blur: 2.6 }
        };
        let G = MODES.d, u = 1, W = 0, H = 0, stageTop = 0, wordPx = 0, groundPx = 0;

        function layout() {
            W = root.clientWidth; H = root.clientHeight;
            const mobile = (W / H < 1.2) || W < 820;
            G = mobile ? MODES.m : MODES.d;
            root.classList.toggle('m', mobile);
            u = Math.min(W / G.fw, H / G.fh);
            root.style.setProperty('--fw', G.fw + 'px');
            root.style.setProperty('--fh', G.fh + 'px');
            root.style.setProperty('--u', u);
            stageTop = (H - G.fh * u) / 2;
            wordPx = stageTop + G.wordTop * u;
            groundPx = stageTop + G.ground * u;

            const s = u * G.dotRef / 762;
            const tw = Math.max(22, 45.4 * s), th = Math.max(20, 41 * s);
            dots.style.height = (wordPx + .75 * G.cap * u) + 'px';
            dots.style.setProperty('--dw', tw + 'px');
            dots.style.setProperty('--dh', th + 'px');
            dots.style.setProperty('--dx', mod(W / 2 - tw / 2, tw) + 'px');
            dots.style.setProperty('--dy', (31 * s - th / 2) + 'px');
            draw();
        }

        /* ---------- Fondo: negro + resplandor del color actual ---------- */
        const ROWS = [0, 70, 120, 200, 248, 300, 380, 450, 530, 610, 700, 810];
        const FAC = [.06, .12, .22, .45, .62, .74, .86, .80, .62, .42, .22, .10];   // 0 = negro, 1 = color pleno

        function rowPx(r) {
            const R = [0, 159, 628, 810], P = [0, wordPx, groundPx, H];
            for (let k = 0; k < 3; k++) {
                if (r <= R[k + 1]) return P[k] + (P[k + 1] - P[k]) * ((r - R[k]) / (R[k + 1] - R[k]));
            }
            return H;
        }
        const glow = (c, f) => BASE.map((b, k) => Math.round(b + (c[k] - b) * f));
        const COL = i => PAL[mod(mod(i, N), PAL.length)].c;

        /* ---------- Dibujo (cada cuadro) ---------- */
        let pos = 0, shown = -1;

        function draw() {
            cards.forEach(c => {
                let o = mod(c.i - pos, N);
                if (o >= N / 2) o -= N;
                const t = Math.min(1, Math.abs(o));
                const s = 1 + (SIDE - 1) * t;
                const blur = G.blur * t;
                c.o = o;
                c.el.style.transform = 'translate3d(' + (o * G.step) + 'px,0,0) scale(' + s + ')';
                c.el.style.filter = blur > .05 ? 'blur(' + blur + 'px)' : 'none';
                c.el.style.zIndex = String(100 - Math.round(Math.abs(o) * 10));
                c.el.classList.toggle('is-center', Math.abs(o) < .5);
            });

            const i0 = Math.floor(pos), f = pos - i0;
            const a = COL(i0), b = COL(i0 + 1);
            const c = a.map((v, k) => v + (b[k] - v) * f);
            const stops = ROWS.map((r, k) => {
                const rgb = glow(c, FAC[k]);
                return 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ') ' + clamp(rowPx(r), 0, H).toFixed(1) + 'px';
            });
            root.style.background = 'linear-gradient(180deg,' + stops.join(',') + ')';

            const cur = mod(Math.round(pos), N);
            if (cur !== shown) { shown = cur; fillPanel(cur); }
        }

        function fillPanel(i) {
            const it = items[i];
            F.name.textContent = F.name.title = it.title;
            F.cat.textContent = CAT[it.category] || it.category;
            F.plat.textContent = F.plat.title = it.tag;
            F.fmt.textContent = (V || /shorts|tiktok/i.test(it.videoSrc)) ? 'Vertical 9:16' : 'Horizontal 16:9';
        }

        /* ---------- Curva cubic-bezier(0.51, 0, 0, 0.98) ---------- */
        const X1 = .51, Y1 = 0, X2 = 0, Y2 = .98;
        const bz = (t, p1, p2) => 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
        function ease(x) {
            let lo = 0, hi = 1;
            for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (bz(m, X1, X2) < x) lo = m; else hi = m; }
            return bz((lo + hi) / 2, Y1, Y2);
        }
        function invEase(y) {
            let lo = 0, hi = 1;
            for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (bz(m, Y1, Y2) < y) lo = m; else hi = m; }
            return bz((lo + hi) / 2, X1, X2);
        }

        /* ---------- Movimiento ---------- */
        let mv = null, raf = 0, queued = 0, announce = false;

        function go(to, say = true) {
            announce = say;
            if (reduce.matches) { pos = to; draw(); settled(); return; }
            mv = { from: pos, to, start: performance.now() };
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
        }

        function frame(now) {
            if (!mv) return;
            const x = clamp((now - mv.start) / DUR, 0, 1);
            pos = mv.from + (mv.to - mv.from) * ease(x);
            if (x >= 1) { pos = mv.to; mv = null; draw(); settled(); return; }
            draw();
            raf = requestAnimationFrame(frame);
        }

        function settled() {
            if (announce) statusEl.textContent = PAL[mod(mod(Math.round(pos), N), PAL.length)].n + ': ' + items[mod(Math.round(pos), N)].title;
            if (queued) { const d = queued; queued = 0; go(Math.round(pos) + d); return; }
            auto();
        }

        function press(d) {
            if (ptr && ptr.active) return;
            if (mv) { queued = d; return; }
            go(Math.round(pos) + d);
        }

        /* ---------- Autoplay ---------- */
        let timer = 0, holding = false, focusPaused = false, inView = true, revealed = false;

        function auto(ms) {
            clearTimeout(timer);
            if (reduce.matches || document.hidden || holding || focusPaused || mv || ptr || !revealed || !inView) return;
            timer = setTimeout(() => {
                if (!mv && !ptr && !holding && !focusPaused && !document.hidden && inView) go(Math.round(pos) + 1, false);
            }, ms == null ? WAIT : ms);
        }

        document.addEventListener('visibilitychange', () => { document.hidden ? clearTimeout(timer) : auto(); });
        root.addEventListener('focusin', e => { if (e.target.matches && e.target.matches(':focus-visible')) { focusPaused = true; clearTimeout(timer); } });
        root.addEventListener('focusout', () => setTimeout(() => { focusPaused = !!root.querySelector(':focus-visible'); auto(); }, 0));
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(es => { inView = es[0].isIntersecting; inView ? auto() : clearTimeout(timer); }, { threshold: .25 }).observe(root);
        }

        /* ---------- Flechas y teclado ---------- */
        $('.mc-prev').addEventListener('click', () => press(-1));
        $('.mc-next').addEventListener('click', () => press(1));
        root.addEventListener('keydown', e => {
            if (e.key === 'ArrowLeft') press(-1);
            if (e.key === 'ArrowRight') press(1);
        });

        /* ---------- Abrir video con tu modal existente ---------- */
        function openVideo(it) {
            const d = document.createElement('div');
            d.className = 'showcase-card';           // tu script.js escucha esta clase
            d.style.display = 'none';
            d.setAttribute('data-video-type', it.videoType || 'youtube');
            d.setAttribute('data-video-src', it.videoSrc);
            document.body.appendChild(d);
            d.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            d.remove();
        }
        viewBtn.addEventListener('click', () => openVideo(items[mod(Math.round(pos), N)]));

        /* ---------- Arrastre y toque ---------- */
        let ptr = null;

        drag.addEventListener('pointerdown', e => {
            if ((e.pointerType === 'mouse' && e.button !== 0) || ptr) return;
            ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, pos0: pos, active: false, resume: mv ? mv.to : null, trail: [{ x: e.clientX, t: performance.now() }] };
            if (mv) { cancelAnimationFrame(raf); mv = null; }
            queued = 0; holding = true; clearTimeout(timer);
            try { drag.setPointerCapture(e.pointerId); } catch (_) { }
        });

        drag.addEventListener('pointermove', e => {
            if (!ptr || e.pointerId !== ptr.id) return;
            const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
            if (!ptr.active) {
                if (Math.hypot(dx, dy) >= 5 && Math.abs(dx) > Math.abs(dy)) { ptr.active = true; drag.classList.add('grabbing'); }
                else return;
            }
            pos = ptr.pos0 - dx / (G.step * u);
            const now = performance.now();
            ptr.trail.push({ x: e.clientX, t: now });
            while (ptr.trail.length > 2 && now - ptr.trail[0].t > 90) ptr.trail.shift();
            draw();
        });

        function release(e, cancelled) {
            if (!ptr || e.pointerId !== ptr.id) return;
            const p = ptr; ptr = null; holding = false;
            drag.classList.remove('grabbing');

            if (!p.active) {                       // toque sin arrastre
                if (!cancelled && p.resume == null) {
                    const hit = cards.filter(c => {
                        const r = c.el.getBoundingClientRect();
                        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
                    }).sort((a, b) => Math.abs(a.o) - Math.abs(b.o))[0];
                    if (hit) {
                        if (Math.abs(hit.o) < .5) { openVideo(items[hit.i]); auto(); }
                        else go(Math.round(pos) + Math.round(hit.o));
                        return;
                    }
                }
                if (p.resume != null) go(p.resume); else auto();
                return;
            }

            const now = performance.now();
            const first = p.trail[0], last = p.trail[p.trail.length - 1];
            const speed = (now - last.t < 90 && last.t > first.t) ? (last.x - first.x) / (last.t - first.t) : 0;
            let target = Math.round(pos);
            if (Math.abs(speed) > .45 && !cancelled) target = speed < 0 ? Math.ceil(pos) : Math.floor(pos);

            const remaining = Math.min(1, Math.abs(target - pos));
            announce = true;
            if (remaining < .001 || reduce.matches) { pos = target; draw(); settled(); return; }
            const dir = Math.sign(target - pos);
            // se une a la curva para continuar justo desde donde soltaste
            mv = { from: target - dir, to: target, start: now - invEase(1 - remaining) * DUR };
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
        }
        drag.addEventListener('pointerup', e => release(e, false));
        drag.addEventListener('pointercancel', e => release(e, true));
        drag.addEventListener('lostpointercapture', e => release(e, true));

        /* ---------- Entrada y arranque ---------- */
        function reveal() {
            if (revealed) return;
            revealed = true;
            root.classList.remove('pending');
            if (!reduce.matches && root.animate) {
                const fx = (sel, delay) => root.querySelectorAll(sel).forEach(el => el.animate(
                    [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }],
                    { duration: 850, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
                fx('.mc-word', 0); fx('.mc-cards', 60); fx('.mc-arrow', 150); fx('.mc-panel', 150);
            }
            auto(1000 + WAIT);
        }

        layout();
        if ('ResizeObserver' in window) new ResizeObserver(layout).observe(root);
        else window.addEventListener('resize', layout);

        const imgs = Promise.all(cards.map(c => c.img.decode ? c.img.decode().catch(() => { }) : Promise.resolve()));
        const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        Promise.all([imgs, fonts]).then(() => requestAnimationFrame(reveal));
        setTimeout(reveal, 4000);                  // seguro: se muestra aunque algo tarde
    }
})();