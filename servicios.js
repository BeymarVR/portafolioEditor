/* ==========================================================================
   servicios.js — Secciones SERVICIOS ('servicios') y GTA VI ('gta')
   Todo el contenido sale de SERVICIOS y GTA (content.js).
   ========================================================================== */
(function () {
    'use strict';

    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14h4"/></svg>';

    /* ======================= SERVICIOS ======================= */
    App.register('servicios', function (root) {
        const esc = App.esc;
        const S = SERVICIOS;

        const part = p => '<div class="sv-part"><h4>' + esc(p.title) + '</h4><ul class="sv-list">' +
            p.items.map(i => '<li>' + CHECK + '<span>' + esc(i) + '</span></li>').join('') + '</ul></div>';

        const cards = S.plans.map(function (p) {
            const body = p.custom
                ? '<div class="sv-custom">' + CHAT + '<p>' + esc(p.blurb) + '</p></div>'
                : '<p class="sv-blurb">' + esc(p.blurb || '') + '</p><div class="sv-parts">' + part(p.largos) + part(p.cortos) + '</div>';
            return '<article class="sv-card' + (p.featured ? ' feat' : '') + '">' +
                (p.featured ? '<span class="sv-badge">Más pedido</span>' : '') +
                '<h3 class="sv-name">' + esc(p.name) + '</h3>' + body +
                '<a class="pill sv-cta' + (p.featured ? '' : ' pill-ghost') + '" target="_blank" rel="noopener" href="' + esc(SITE.wa(p.msg)) + '">' + esc(p.cta) + '</a>' +
                '</article>';
        }).join('');

        root.innerHTML = '<div class="sv"><div><h2 class="sec-title">' + esc(S.title) + '</h2></div><div class="sv-grid">' + cards + '</div></div>';

        const title = root.querySelector('.sec-title');
        const items = root.querySelectorAll('.sv-card');
        return {
            enter: function () {
                root.scrollTop = 0;
                gsap.fromTo(title, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', delay: .3 });
                gsap.fromTo(items, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .14, delay: .45 });
            },
            leave: function () { }
        };
    });

    /* ======================= GTA VI ======================= */
    App.register('gta', function (root) {
        const esc = App.esc;
        const G = GTA;

        const palm =
            '<svg class="gt-palm %c" viewBox="0 0 200 420"><g fill="#12062b" stroke="#12062b">' +
            '<path d="M100 420C94 320 104 210 122 120" fill="none" stroke-width="9" stroke-linecap="round"/>' +
            '<path d="M122 120Q72 62 4 112Q72 92 122 120Z"/><path d="M122 120Q150 50 214 58Q160 84 122 120Z"/>' +
            '<path d="M122 120Q90 40 40 14Q108 36 122 120Z"/><path d="M122 120Q170 120 200 176Q150 140 122 120Z"/>' +
            '<path d="M122 120Q62 140 30 206Q84 150 122 120Z"/></g></svg>';

        const scene =
            '<div class="gt-scene" aria-hidden="true"><div class="gt-sun"></div>' +
            '<svg class="gt-sky" viewBox="0 0 1440 200" preserveAspectRatio="none"><path fill="#1a0b3d" d="M0 200V150h40v-30h30v30h30V90h40v60h25v-45h35v45h40V70h45v80h30v-55h40v55h35V110h30v40h40V60h35v90h30v-35h45v35h40V100h35v50h30V80h40v70h35v-40h40v40h45V95h35v55h30v-30h40v30h35V70h40v80h30v-50h40v50h45V110h35v40h30v-25h40v25h40V85h35v65h30v-40h45v40h40V120h30v30h35V90h40v60h25v-35h35v35h50v50Z"/></svg>' +
            palm.replace('%c', 'l') + palm.replace('%c', 'r') + '</div>';

        const logo = (G.logo
            ? '<img alt="GTA VI" src="' + esc(G.logo) + '" onerror="this.outerHTML=\'<span class=&quot;txt&quot;>VI</span>\'">'
            : '<img alt="GTA VI" src="assets/gtavi.webp" onerror="this.outerHTML=\'<span class=&quot;txt&quot;>VI</span>\'">');

        const packs = G.packs.map(function (p) {
            return '<article class="gt-card' + (p.pro ? ' pro' : '') + '">' +
                '<span class="gt-tier">' + esc(p.tier) + '</span>' +
                '<h3 class="gt-name">' + esc(p.name) + '</h3>' +
                (p.includes ? '<p class="gt-inc">' + esc(p.includes) + '</p>' : '') +
                '<ul class="gt-feats">' + p.features.map(f => '<li>' + CHECK + esc(f) + '</li>').join('') + '</ul>' +
                '<div class="gt-vol"><div><strong>' + p.longs + '</strong><span>videos largos<br>(YouTube)</span></div>' +
                '<span class="plus">+</span><div><strong>' + p.reels + '</strong><span>reels</span></div></div>' +
                '<p class="gt-week">a la semana</p>' +
                '<div class="gt-price">$' + p.price + '</div>' +
                '<a class="gt-btn" target="_blank" rel="noopener" href="' + esc(SITE.wa(p.msg)) + '">' + esc(p.cta) + '</a>' +
                '</article>';
        }).join('');

        root.innerHTML =
            '<div class="gt">' + scene +
            '<div class="gt-head">' +
            '<span class="gt-kicker">' + esc(G.kicker) + '</span>' +
            '<h2 class="gt-title"><span class="gt-top">PAQUETES PARA</span><span class="gt-vi">' + logo + '</span></h2>' +
            '<p class="gt-sub">' + esc(G.subtitle) + '</p></div>' +
            '<div class="gt-grid">' + packs + '</div></div>';

        const head = root.querySelector('.gt-head').children;
        const cards = root.querySelectorAll('.gt-card');
        const sun = root.querySelector('.gt-sun');
        return {
            enter: function () {
                root.scrollTop = 0;
                gsap.fromTo(sun, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: .8, duration: 1.8, ease: 'expo.out', delay: .2 });
                gsap.fromTo(head, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .1, delay: .3 });
                gsap.fromTo(cards, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: .16, delay: .6 });
            },
            leave: function () { }
        };
    });
})();