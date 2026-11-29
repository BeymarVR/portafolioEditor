/* ==========================================================================
   trabajos.js — Secciones YOUTUBE (type 'long') y SHORTS (type 'short')
   Las dos usan el mismo carrusel. Los videos salen de VIDEOS (content.js)
   y los filtros se crean solos con el campo "tema" de cada video.
   ========================================================================== */
(function () {
    'use strict';

    const T = (typeof TRABAJOS !== 'undefined') ? TRABAJOS : {};
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    // Interpola en una lista de valores según la distancia al centro (0, 1, 2...)
    function interp(arr, t) {
        const last = arr.length - 1;
        if (t >= last) return arr[last];
        const i = Math.floor(t), f = t - i;
        return arr[i] + (arr[i + 1] - arr[i]) * f;
    }

    const ICON = {
        prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
        next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
        play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>'
    };

    function build(id, type, defaults, look) {
        App.register(id, function (root) {
            const esc = App.esc;
            const cfg = Object.assign({}, defaults, T[id] || {});
            const all = VIDEOS.filter(v => v.type === type).sort((a, b) => a.order - b.order);

            // Categorías (en el orden en que aparecen)
            const temas = [];
            all.forEach(v => { if (v.tema && temas.indexOf(v.tema) < 0) temas.push(v.tema); });

            let items = all.slice(), cur = 0, pos = 0, active = false;
            const state = { p: 0 };
            let cw = 300, ch = 170, ax = [0, 200, 360, 480], below = false, stageW = 800;

            /* ---------- HTML ---------- */
            root.innerHTML =
                '<div class="tr tr-' + type + '">' +
                '<div class="tr-head">' +
                '<div><h2 class="tr-title">' + esc(cfg.title) + '</h2>' +
                (cfg.sub ? '<p class="tr-sub">' + esc(cfg.sub) + '</p>' : '') + '</div>' +
                (temas.length > 1 ?
                    '<div class="tr-filters"><span class="tr-flabel">' + esc(cfg.filterLabel) + '</span>' +
                    '<div class="tr-chips">' +
                    '<button class="tr-chip on" type="button" data-t="">' + esc(cfg.all) + '</button>' +
                    temas.map(t => '<button class="tr-chip" type="button" data-t="' + esc(t) + '">' + esc(t) + '</button>').join('') +
                    '</div></div>' : '') +
                '</div>' +
                '<div class="tr-stage">' +
                '<div class="tc-layer"></div>' +
                '<button class="tc-arrow tc-prev" type="button" aria-label="Anterior">' + ICON.prev + '</button>' +
                '<button class="tc-arrow tc-next" type="button" aria-label="Siguiente">' + ICON.next + '</button>' +
                '</div>' +
                '<div class="tr-cap"></div>' +
                '</div>';

            const head = root.querySelector('.tr-head');
            const stage = root.querySelector('.tr-stage');
            const layer = root.querySelector('.tc-layer');
            const cap = root.querySelector('.tr-cap');
            const bPrev = root.querySelector('.tc-prev');
            const bNext = root.querySelector('.tc-next');
            let cards = [];

            /* ---------- Tarjetas ---------- */
            function buildCards() {
                layer.innerHTML = items.map((v, i) =>
                    '<div class="tc-card" data-i="' + i + '" role="button" aria-label="Ver: ' + esc(v.title) + '">' +
                    '<img alt="" draggable="false" src="' + esc(v.thumbnail) + '">' +
                    '<span class="tc-play">' + ICON.play + '</span></div>').join('');
                cards = Array.prototype.slice.call(layer.children);
                cards.forEach(c => c.querySelector('img').addEventListener('error', function () { this.style.display = 'none'; }));
            }

            /* ---------- Medidas ---------- */
            function layout() {
                const mobile = window.innerWidth <= 820;
                stageW = stage.clientWidth || 800;
                const vh = window.innerHeight;

                if (type === 'long') {
                    cw = Math.min(stageW * (mobile ? .74 : .44), vh * (mobile ? .3 : .42) * 16 / 9, 660);
                    cw = Math.max(cw, 200);
                    ch = cw * 9 / 16;
                } else {
                    ch = Math.min(vh * (mobile ? .46 : .5), 540);
                    cw = Math.min(ch * 9 / 16, stageW * .5);
                    ch = cw * 16 / 9;
                }
                below = mobile || look.arrows === 'below';
                const gap1 = below ? (mobile ? 14 : 22) : 86;
                const gap2 = mobile ? 12 : look.gap2;

                ax = [0];
                for (let k = 1; k < look.scales.length; k++) {
                    const prevW = cw * look.scales[k - 1], w = cw * look.scales[k];
                    ax[k] = ax[k - 1] + prevW / 2 + (k === 1 ? gap1 : gap2) + w / 2;
                }

                stage.style.height = (ch + (below ? 74 : 0)) + 'px';
                cards.forEach(c => {
                    c.style.width = cw + 'px';
                    c.style.height = ch + 'px';
                    c.style.marginLeft = (-cw / 2) + 'px';
                });

                // Flechas: a los lados del video central o debajo
                const mid = stageW / 2;
                if (below) {
                    bPrev.style.top = bNext.style.top = (ch + 18) + 'px';
                    bPrev.style.left = (mid - 23 - 40) + 'px';
                    bNext.style.left = (mid - 23 + 40) + 'px';
                } else {
                    const x = cw / 2 + gap1 / 2;
                    bPrev.style.top = bNext.style.top = (ch / 2 - 23) + 'px';
                    bPrev.style.left = (mid - x - 23) + 'px';
                    bNext.style.left = (mid + x - 23) + 'px';
                }
                render();
            }

            /* ---------- Dibujo ---------- */
            function X(a) {
                const last = ax.length - 1;
                if (a >= last) return ax[last] + (a - last) * (ax[last] - ax[last - 1]);
                return interp(ax, a);
            }

            function render() {
                const near = Math.round(pos);
                for (let i = 0; i < cards.length; i++) {
                    const d = i - pos, a = Math.abs(d);
                    const x = Math.sign(d) * X(a);
                    const s = interp(look.scales, a), o = interp(look.ops, a);
                    const c = cards[i];
                    c.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0) scale(' + s.toFixed(4) + ')';
                    c.style.opacity = o.toFixed(3);
                    c.style.zIndex = 100 - Math.round(a * 10);
                    c.style.visibility = o < .01 ? 'hidden' : 'visible';
                    c.style.pointerEvents = o < .01 ? 'none' : 'auto';
                    c.classList.toggle('cur', i === near);
                }
            }

            function setCaption(animate) {
                const v = items[cur];
                if (!v) { cap.innerHTML = ''; return; }
                const num = n => String(n).padStart(2, '0');
                cap.innerHTML =
                    '<div class="tr-count">' + (v.tema ? '<span class="tr-tema">' + esc(v.tema) + '</span>' : '') +
                    num(cur + 1) + ' / ' + num(items.length) + '</div>' +
                    '<h3 class="tr-vtitle">' + esc(v.title) + '</h3>' +
                    '<p class="tr-vdesc">' + esc(v.description) + '</p>' +
                    '<button class="pill pill-ghost tr-play" type="button">' + esc(cfg.cta) + '</button>';
                if (animate) gsap.fromTo(cap, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .55, ease: 'expo.out' });
                bPrev.disabled = cur <= 0;
                bNext.disabled = cur >= items.length - 1;
            }

            function goto(i, instant) {
                i = clamp(i, 0, items.length - 1);
                const changed = i !== cur;
                cur = i;
                gsap.killTweensOf(state);
                if (instant) { state.p = pos = i; render(); }
                else gsap.to(state, { p: i, duration: .8, ease: 'power3.out', onUpdate: function () { pos = state.p; render(); } });
                if (changed || instant) setCaption(changed && !instant);
            }

            /* ---------- Filtros ---------- */
            const chipsBox = root.querySelector('.tr-chips');
            if (chipsBox) chipsBox.addEventListener('click', function (e) {
                const b = e.target.closest('.tr-chip');
                if (!b) return;
                chipsBox.querySelectorAll('.tr-chip').forEach(x => x.classList.toggle('on', x === b));
                const t = b.dataset.t;
                const next = t ? all.filter(v => v.tema === t) : all.slice();
                gsap.to(layer, {
                    opacity: 0, duration: .2, onComplete: function () {
                        items = next; cur = 0;
                        buildCards(); layout();
                        state.p = pos = 0; render(); setCaption(true);
                        gsap.to(layer, { opacity: 1, duration: .45 });
                    }
                });
            });

            /* ---------- Flechas y botón "Ver video" ---------- */
            bPrev.addEventListener('click', () => goto(cur - 1));
            bNext.addEventListener('click', () => goto(cur + 1));
            cap.addEventListener('click', function (e) {
                if (e.target.closest('.tr-play') && items[cur]) App.openVideo(items[cur]);
            });

            /* ---------- Arrastrar, clic, rueda horizontal, teclado ---------- */
            let dragging = false, sx = 0, sp = 0, moved = 0, lx = 0, lt = 0, vel = 0;
            stage.addEventListener('pointerdown', function (e) {
                if (e.target.closest('.tc-arrow')) return;
                dragging = true; moved = 0; sx = lx = e.clientX; sp = pos; lt = performance.now(); vel = 0;
                gsap.killTweensOf(state);
                stage.classList.add('grabbing');
            });
            window.addEventListener('pointermove', function (e) {
                if (!dragging) return;
                const spacing = ax[1] || 200, now = performance.now();
                moved = Math.max(moved, Math.abs(e.clientX - sx));
                pos = state.p = clamp(sp - (e.clientX - sx) / spacing, -.3, items.length - .7);
                vel = .6 * vel + .4 * ((lx - e.clientX) / spacing) / (Math.max(now - lt, 1) / 1000);
                lx = e.clientX; lt = now;
                render();
            });
            function endDrag() {
                if (!dragging) return;
                dragging = false;
                stage.classList.remove('grabbing');
                if (moved > 6) {
                    const t = Math.round(pos + clamp(vel, -6, 6) * .15);
                    cur = -1; goto(t);                    // fuerza actualizar el pie
                }
            }
            window.addEventListener('pointerup', endDrag);
            window.addEventListener('pointercancel', endDrag);

            stage.addEventListener('click', function (e) {
                if (moved > 6) return;                     // fue un arrastre
                const c = e.target.closest('.tc-card');
                if (!c) return;
                const i = +c.dataset.i;
                if (i === cur) App.openVideo(items[i]); else goto(i);
            });

            let wa = 0, wl = 0;
            stage.addEventListener('wheel', function (e) {
                if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;     // vertical: cambia de sección
                e.preventDefault();
                const now = performance.now();
                if (now - wl < 350) return;
                wa += e.deltaX;
                if (Math.abs(wa) > 30) { goto(cur + Math.sign(wa)); wa = 0; wl = now; }
            }, { passive: false });

            window.addEventListener('keydown', function (e) {
                if (!active || document.getElementById('modal').classList.contains('open')) return;
                if (e.key === 'ArrowLeft') goto(cur - 1);
                else if (e.key === 'ArrowRight') goto(cur + 1);
            });

            /* ---------- Arranque ---------- */
            buildCards();
            layout();
            setCaption(false);

            return {
                enter: function () {
                    active = true;
                    layout();
                    gsap.fromTo(head.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .08, delay: .3 });
                    gsap.fromTo(stage, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: .4 });
                    gsap.fromTo(cap, { opacity: 0 }, { opacity: 1, duration: .8, delay: .7 });
                },
                leave: function () { active = false; },
                resize: layout
            };
        });
    }

    /* Textos por defecto (puedes cambiarlos en content.js con el bloque TRABAJOS) */
    build('youtube', 'long', {
        title: 'Trabajos YouTube', sub: 'Videos largos', filterLabel: 'Filtros', all: 'Todos', cta: 'Ver video'
    }, { scales: [1, .7, .5, .4], ops: [1, .85, .45, 0], gap2: 24, arrows: 'side' });

    build('shorts', 'short', {
        title: 'Shorts, Reels y TikToks', sub: 'Videos verticales', filterLabel: 'Filtros', all: 'Todos', cta: 'Ver video'
    }, { scales: [1, .8, .64, .5], ops: [1, .9, .6, 0], gap2: 18, arrows: 'below' });
})();