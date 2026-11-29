/* ==========================================================================
   proceso.js — Secciones CÓMO TRABAJO ('proceso') y SOBRE MÍ ('sobre-mi')
   Todo el contenido sale de PROCESO y SOBRE_MI (content.js).
   ========================================================================== */
(function () {
    'use strict';

    // Imagen con respaldo: si el archivo no existe, se muestra el cuadro "Tu imagen aquí"
    function imgTag(src, cls) {
        const e = App.esc;
        return '<div class="imgph ' + cls + '">' +
            (src ? '<img alt="" loading="lazy" src="' + e(src) + '" onerror="this.remove()">' : '') + '</div>';
    }

    /* ======================= CÓMO TRABAJO ======================= */
    App.register('proceso', function (root) {
        const esc = App.esc;
        const P = PROCESO;

        // Flechas dibujadas a mano (la 1ª sube, la 2ª baja). pathLength=1 permite animar el trazo.
        const arrowUp =
            '<svg viewBox="0 0 120 70" aria-hidden="true">' +
            '<path pathLength="1" d="M6 54C26 10 78 2 106 38"/>' +
            '<path pathLength="1" d="M90 36L108 40L102 22"/></svg>';
        const arrowDown =
            '<svg viewBox="0 0 120 70" aria-hidden="true">' +
            '<path pathLength="1" d="M6 16C26 60 78 68 106 32"/>' +
            '<path pathLength="1" d="M90 34L108 30L102 48"/></svg>';

        let html = '<div class="pr"><div><h2 class="sec-title">' + esc(P.title) + '</h2></div><div class="pr-flow">';
        P.steps.forEach(function (s, i) {
            html += '<article class="pr-card">' +
                '<div class="pr-img-wrap" style="position:relative">' +
                '<span class="pr-num">' + (i + 1) + '</span>' + imgTag(s.img, 'pr-img') + '</div>' +
                '<h3>' + esc(s.title) + '</h3><p>' + esc(s.text) + '</p></article>';
            if (i < P.steps.length - 1) {
                html += '<div class="pr-arrow' + (i % 2 ? ' down' : '') + '">' + (i % 2 ? arrowDown : arrowUp) + '</div>';
            }
        });
        html += '</div></div>';
        root.innerHTML = html;

        const title = root.querySelector('.sec-title');
        const cardsEl = root.querySelectorAll('.pr-card');
        const arrows = root.querySelectorAll('.pr-arrow');
        const paths = root.querySelectorAll('.pr-arrow path');

        // Trazo oculto al inicio
        gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });

        return {
            enter: function () {
                gsap.fromTo(title, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .3 });
                gsap.fromTo(cardsEl, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .18, delay: .4 });
                gsap.set(paths, { strokeDashoffset: 1 });
                arrows.forEach(function (a, i) {
                    gsap.to(a.querySelectorAll('path'), { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut', stagger: .6, delay: 1.0 + i * .5 });
                });
            },
            leave: function () { }
        };
    });

    /* ======================= SOBRE MÍ ======================= */
    App.register('sobre-mi', function (root) {
        const esc = App.esc;
        const A = SOBRE_MI;

        // Miniatura del video de presentación (la toma de YouTube; se puede forzar con A.videoThumb)
        const m = String(A.video || '').match(/youtu\.be\/([\w-]{11})|[?&]v=([\w-]{11})|shorts\/([\w-]{11})/);
        const vid = m ? (m[1] || m[2] || m[3]) : '';
        const thumb = A.videoThumb || (vid ? 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg' : '');

        const playIcon = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>';

        root.innerHTML =
            '<div class="ab">' +
            '<div><h2 class="sec-title">' + esc(A.title) + '</h2></div>' +
            '<div class="ab-grid">' +
            imgTag(A.photo, 'ab-photo') +
            '<div class="ab-right">' +
            '<div class="ab-video imgph" role="button" tabindex="0" aria-label="Ver video de presentación">' +
            (thumb ? '<img alt="" src="' + esc(thumb) + '" onerror="this.remove()">' : '') +
            '<span class="ab-play">' + playIcon + '</span><span class="ab-vlabel">Conoceme un poco</span></div>' +
            '<h3 class="ab-heading">' + esc(A.heading) + '</h3>' +
            '<div class="ab-text">' + A.text.map(t => '<p>' + esc(t) + '</p>').join('') + '</div>' +
            '<div class="ab-stats">' + A.stats.map(s => '<div class="ab-stat"><b>' + esc(s.n) + '</b><span>' + esc(s.label) + '</span></div>').join('') + '</div>' +
            '</div></div>' +
            '<div class="ab-bottom">' +
            '<div class="ab-skills">' + A.skills.map(function (s) {
                return '<div class="ab-skill"><div class="ab-sicon">' +
                    (s.icon ? '<img alt="" src="' + esc(s.icon) + '" onerror="this.remove()">' : esc(s.name.slice(0, 2))) + '</div>' +
                    '<div class="ab-sinfo"><div class="ab-srow"><span>' + esc(s.name) + '</span><span>' + s.pct + '%</span></div>' +
                    '<div class="ab-bar"><i data-w="' + s.pct + '"></i></div></div></div>';
            }).join('') + '</div>' +
            '<div class="ab-tags">' + A.tags.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>' +
            '</div></div>';

        const box = root.querySelector('.ab-video');
        const open = function () { App.openVideo(A.video); };
        box.addEventListener('click', open);
        box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });

        const title = root.querySelector('.sec-title');
        const photo = root.querySelector('.ab-photo');
        const right = root.querySelector('.ab-right').children;
        const bottom = root.querySelector('.ab-bottom').children;
        const bars = root.querySelectorAll('.ab-bar i');

        return {
            enter: function () {
                root.scrollTop = 0;
                gsap.fromTo(title, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .3 });
                gsap.fromTo(photo, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: .4 });
                gsap.fromTo(right, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .1, delay: .5 });
                gsap.fromTo(bottom, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .12, delay: .9 });
                bars.forEach(function (b) {
                    gsap.fromTo(b, { width: '0%' }, { width: b.dataset.w + '%', duration: 1.4, ease: 'expo.out', delay: 1.1 });
                });
            },
            leave: function () { }
        };
    });
})();