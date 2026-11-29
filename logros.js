/* ==========================================================================
   logros.js — Secciones TESTIMONIOS ('testimonios') y LOGROS ('logros')
   Todo el contenido sale de TESTIMONIOS y LOGROS (content.js).
   ========================================================================== */
(function () {
    'use strict';

    function imgTag(src, cls) {
        const e = App.esc;
        return '<div class="imgph ' + cls + '">' +
            (src ? '<img alt="" loading="lazy" src="' + e(src) + '" onerror="this.remove()">' : '') + '</div>';
    }

    /* ======================= TESTIMONIOS ======================= */
    App.register('testimonios', function (root) {
        const esc = App.esc;
        const T = TESTIMONIOS;
        const star = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.95 6.2 6.8.9-5 4.7 1.25 6.7L12 17.7l-6 3.3 1.25-6.7-5-4.7 6.8-.9L12 2.5Z"/></svg>';
        const initials = n => String(n || '').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

        const cards = T.items.map(function (t, i) {
            // Captura de chat: solo imagen
            if (t.shot) {
                return '<article class="ts-card ts-shot" data-shot="' + esc(t.shot) + '" role="button" tabindex="0" aria-label="Ver captura en grande">' +
                    '<img alt="' + esc(t.name ? 'Mensaje de ' + t.name : 'Mensaje de un cliente') + '" loading="lazy" src="' + esc(t.shot) + '" onerror="this.closest(\'.ts-card\').remove()">' +
                    '</article>';
            }
            // Testimonio de texto
            return '<article class="ts-card">' +
                '<div class="ts-stars">' + star + star + star + star + star + '</div>' +
                '<p class="ts-text">“' + esc(t.text) + '”</p>' +
                '<div class="ts-who"><div class="ts-avatar">' + esc(initials(t.name)) +
                (t.avatar ? '<img alt="" src="' + esc(t.avatar) + '" onerror="this.remove()">' : '') + '</div>' +
                '<div><h4 class="ts-name">' + esc(t.name) + '</h4><p class="ts-role">' + esc(t.role) + '</p></div></div>' +
                '</article>';
        }).join('');

        // El grupo se repite varias veces para que cubra pantallas anchas; luego se duplica para el bucle sin saltos.
        const repeats = Math.max(1, Math.ceil(6 / T.items.length));
        const group = '<div class="ts-group">' + new Array(repeats + 1).join(cards) + '</div>';

        root.innerHTML =
            '<div class="ts">' +
            '<div class="ts-head"><h2 class="sec-title">' + esc(T.title) + '</h2></div>' +
            '<div class="ts-wrap" aria-label="Testimonios de clientes"><div class="ts-track">' +
            group + group.replace('class="ts-group"', 'class="ts-group" aria-hidden="true"') +
            '</div></div></div>';
        // Clic en una captura: se abre en grande
        let viewer = document.getElementById('shot-viewer');
        if (!viewer) {
            viewer = document.createElement('div');
            viewer.id = 'shot-viewer';
            viewer.className = 'shot-viewer';
            viewer.innerHTML = '<img alt="">';
            document.body.appendChild(viewer);
            viewer.addEventListener('click', function () { viewer.classList.remove('open'); });
            window.addEventListener('keydown', function (e) { if (e.key === 'Escape') viewer.classList.remove('open'); });
        }
        root.addEventListener('click', function (e) {
            const c = e.target.closest('.ts-shot');
            if (!c) return;
            viewer.querySelector('img').src = c.dataset.shot;
            viewer.classList.add('open');
        });

        const title = root.querySelector('.sec-title');
        const wrap = root.querySelector('.ts-wrap');
        const groups = root.querySelectorAll('.ts-group');

        // Velocidad constante: ~60 px por segundo, sin importar cuántos testimonios haya
        function speed() {
            const w = groups[0].scrollWidth;
            if (w) groups.forEach(g => g.style.setProperty('--ts-dur', Math.max(10, w / 100) + 's'));
        }
        speed();

        return {
            enter: function () {
                speed();
                gsap.fromTo(title, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .3 });
                gsap.fromTo(wrap, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: .45 });
            },
            leave: function () { },
            resize: speed
        };
    });

    /* ======================= LOGROS ======================= */
    App.register('logros', function (root) {
        const esc = App.esc;
        const L = LOGROS;

        // Separa el número del sufijo: "17K" -> 17 + "K"
        const m = String(L.big).match(/^([\d.,]+)(.*)$/);
        const target = m ? parseFloat(m[1].replace(',', '.')) : 0;
        const suffix = m ? m[2] : '';

        const arrow = '<svg viewBox="0 0 26 12" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M0 6h24M19 1l5 5-5 5"/></svg>';

        root.innerHTML =
            '<div class="lg">' +
            '<div class="lg-head"><h2 class="sec-title">' + esc(L.title) + '</h2></div>' +
            '<div class="lg-grid">' +
            '<div class="lg-info">' +
            '<div class="lg-big"><b id="lg-num">' + esc(L.big) + '</b><span>' + esc(L.bigLabel) + '</span></div>' +
            '<div class="lg-card">' + L.text.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' +
            (L.link ? '<a class="pill lg-link" target="_blank" rel="noopener" href="' + esc(L.link) + '">Visitar mi canal' + arrow + '</a>' : '') +
            '</div>' +
            '<a class="lg-circle" ' + (L.link ? 'target="_blank" rel="noopener" href="' + esc(L.link) + '"' : '') + ' aria-label="Mi canal de YouTube">' +
            imgTag(L.image, '') + '</a>' +
            '</div></div>';

        const title = root.querySelector('.sec-title');
        const info = root.querySelector('.lg-info').children;
        const circle = root.querySelector('.lg-circle');
        const num = root.querySelector('#lg-num');
        const counter = { v: 0 };

        return {
            enter: function () {
                gsap.fromTo(title, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .3 });
                gsap.fromTo(info, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .12, delay: .4 });
                gsap.fromTo(circle, { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4, ease: 'expo.out', delay: .5, clearProps: 'transform' });
                // contador animado
                counter.v = 0;
                gsap.to(counter, {
                    v: target, duration: 2, ease: 'power3.out', delay: .6,
                    onUpdate: function () { num.textContent = Math.round(counter.v) + suffix; },
                    onComplete: function () { num.textContent = L.big; }
                });
            },
            leave: function () { }
        };
    });
})();