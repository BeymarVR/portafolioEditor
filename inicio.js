/* ==========================================================================
   inicio.js — Sección INICIO
   Anillo 3D con TODAS las miniaturas de VIDEOS (horizontales + verticales).
   - Gira solo, se puede arrastrar con el mouse o el dedo.
   - Clic en una miniatura = abre el video en el modal.
   - Todo el texto sale de INICIO / VIDEOS (content.js).
   ========================================================================== */
(function () {
    'use strict';

    App.register('inicio', function (root) {
        const esc = App.esc;
        const list = VIDEOS.slice().sort((a, b) => a.order - b.order);
        const n = list.length;
        const step = 360 / n;

        /* ---------- HTML ---------- */
        const arrow = '<svg viewBox="0 0 26 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M0 6h24M19 1l5 5-5 5"/></svg>';
        root.innerHTML =
            '<div class="inicio">' +
            '<div class="ring-wrap" id="ring-wrap"><div class="ring" id="ring"></div></div>' +
            '<div class="inicio-scrim"></div>' +
            '<div class="inicio-copy" id="i-copy">' +
            (INICIO.badge ? '<span class="i-badge">' + esc(INICIO.badge) + '</span>' : '') +
            '<h1 class="i-title">' + INICIO.title.map(t => '<span>' + esc(t) + '</span>').join('') + '</h1>' +
            '<p class="i-sub">' + esc(INICIO.subtitle) + '</p>' +
            '<div class="i-actions">' +
            '<a class="pill" id="i-works" href="#/' + esc(INICIO.worksTarget) + '">' + esc(INICIO.btnWorks) + arrow + '</a>' +
            '<a class="pill pill-ghost" target="_blank" rel="noopener" href="' + esc(SITE.wa(INICIO.contactMsg)) + '">' + esc(INICIO.btnContact) + '</a>' +
            '</div></div>' +
            '<div class="i-hint">Arrastra para girar</div>' +
            '</div>';

        const wrap = root.querySelector('#ring-wrap');
        const ring = root.querySelector('#ring');
        const copy = root.querySelector('#i-copy');

        /* ---------- Tarjetas ---------- */
        const cards = list.map(function (v, i) {
            const el = document.createElement('div');
            el.className = 'rcard';
            el.dataset.i = i;
            el.setAttribute('role', 'button');
            el.setAttribute('aria-label', 'Ver: ' + v.title);
            const img = document.createElement('img');
            img.alt = '';
            img.loading = 'lazy';
            img.draggable = false;
            img.src = v.thumbnail;
            img.addEventListener('error', function () { img.style.display = 'none'; });
            el.appendChild(img);
            ring.appendChild(el);
            return { el: el, a: i * step, vertical: v.type === 'short' };
        });

        /* ---------- Medidas (se recalculan al cambiar el tamaño) ---------- */
        let R = 1000, P = 1400;
        const DEPTH = 320;                         // cuánto se aleja el anillo (más = más al fondo)
        const TILT = 7 * Math.PI / 180;            // inclinación del anillo

        function layout() {
            const w = window.innerWidth;
            const s = w <= 820 ? Math.min(Math.max(w / 390, .8), 1.4) * .55
                : Math.min(Math.max(w / 1440, .55), 1.15);
            const LW = 300 * s, LH = 169 * s;      // horizontal 16:9
            const VW = 128 * s, VH = 228 * s;      // vertical 9:16
            R = (LW + 30 * s) / (2 * Math.sin((step / 2) * Math.PI / 180));
            P = R * 1.4;                           // "perspectiva"
            cards.forEach(function (c) {
                const cw = c.vertical ? VW : LW, ch = c.vertical ? VH : LH;
                c.el.style.width = cw + 'px';
                c.el.style.height = ch + 'px';
                c.el.style.marginLeft = (-cw / 2) + 'px';
                c.el.style.marginTop = (-ch / 2) + 'px';
            });
            draw();
        }

        /* ---------- Rotación ---------- */
        let ang = 0, vel = 0, active = false, dragging = false;
        const AUTO = -5;                           // grados por segundo (negativo = gira a la izquierda)

        // Perspectiva calculada a mano: cada tarjeta es un elemento normal,
        // así el z-index funciona y el texto siempre queda por delante.
        function draw() {
            const cosT = Math.cos(TILT), sinT = Math.sin(TILT);
            for (let i = 0; i < cards.length; i++) {
                const c = cards[i], el = c.el;
                const th = (c.a + ang) * Math.PI / 180;
                const cs = Math.cos(th), sn = Math.sin(th);
                if (cs <= 0.05) { el.style.visibility = 'hidden'; continue; }   // de espaldas: no se dibuja
                el.style.visibility = 'visible';
                const zc = R * cs;
                const x = R * sn;
                const y = zc * sinT;
                const z = zc * cosT - R - DEPTH;
                const k = P / (P - z);             // escala por distancia
                el.style.transform = 'translate3d(' + (x * k).toFixed(2) + 'px,' + (y * k).toFixed(2) + 'px,0) scale(' + k.toFixed(4) +
                    ') perspective(900px) rotateY(' + (th * 180 / Math.PI).toFixed(2) + 'deg)';
                el.style.opacity = (0.1 + 0.5 * cs).toFixed(3);
                el.style.zIndex = Math.round(cs * 100);
            }
        }

        function tick(time, dt) {
            if (!active) return;
            const d = Math.min(dt, 64) / 1000;
            if (!dragging) {
                ang += (AUTO + vel) * d;
                vel *= Math.pow(0.04, d);          // la inercia se va apagando
                if (Math.abs(vel) < .01) vel = 0;
                draw();
            }
        }
        gsap.ticker.add(tick);

        /* ---------- Arrastrar + clic ---------- */
        let lastX = 0, lastT = 0, moved = 0;
        wrap.addEventListener('pointerdown', function (e) {
            dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now(); vel = 0;
            wrap.classList.add('grabbing');
        });
        window.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            const dx = e.clientX - lastX, now = performance.now(), dt = Math.max(now - lastT, 1);
            moved += Math.abs(dx);
            ang += dx * 0.16;
            vel = Math.max(-240, Math.min(240, (dx * 0.16) / (dt / 1000)));
            lastX = e.clientX; lastT = now;
            draw();
        });
        function endDrag() { dragging = false; wrap.classList.remove('grabbing'); }
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);

        ring.addEventListener('click', function (e) {
            if (moved > 6) return;                 // fue un arrastre, no un clic
            const card = e.target.closest('.rcard');
            if (card) App.openVideo(list[+card.dataset.i]);
        });

        /* ---------- Ganchos de la app ---------- */
        layout();
        return {
            enter: function () {
                active = true;
                gsap.fromTo(wrap, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'expo.out' });
                gsap.fromTo(copy.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .08, delay: .25 });
            },
            leave: function () { active = false; },
            resize: layout
        };
    });
})();