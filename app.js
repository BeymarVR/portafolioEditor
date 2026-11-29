/* ==========================================================================
   app.js — MOTOR DEL SITIO
   - Una pantalla por sección (SECTIONS de content.js), con ruta por hash: #/youtube
   - Se navega con el menú lateral, la rueda del mouse, el teclado o deslizando
   - Transición vertical suave: la pantalla siguiente sube y la anterior se va hacia arriba
   - Cada sección se "registra" con App.register('id', function(el){ ... })
   ========================================================================== */
(function () {
    'use strict';

    const SEC = SECTIONS, N = SEC.length, S = SETTINGS;
    const $ = (s, r) => (r || document).querySelector(s);
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => S.respectReducedMotion && mq.matches;
    const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const factories = {}, hooks = {};
    const App = window.App = {
        register: function (id, fn) { factories[id] = fn; },   // las secciones se registran aquí
        openVideo: openVideo,
        esc: esc,
        go: function (id) { go(typeof id === 'number' ? id : SEC.findIndex(s => s.id === id)); },
        get index() { return index; }
    };

    /* ---------- Elementos ---------- */
    const stage = $('#stage'), bg = $('#bg');
    const sideList = $('#side-list'), bar = $('.side-bar');
    const burger = $('#burger'), menu = $('#menu'), menuList = $('#menu-list');
    const modal = $('#modal'), modalBox = $('#modal-box');
    let index = 0, pos = 0, busy = false, lockUntil = 0, menuOpen = false, modalOpen = false;
    const state = { pos: 0 };
    let tween = null;

    /* ---------- Logo y redes ---------- */
    $('#logo').innerHTML = '<span class="acc">&lt;</span>' + esc(SITE.brand) + '<span class="acc">/&gt;</span>';
    $('#socials').innerHTML = SITE.socials.map(s => '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a></li>').join('');

    /* ---------- Pantallas ---------- */
    const screens = SEC.map(function (s, i) {
        const el = document.createElement('section');
        el.className = 'screen';
        el.dataset.id = s.id;
        el.setAttribute('aria-label', s.label);
        const inner = document.createElement('div');
        inner.className = 'screen-inner';
        el.appendChild(inner);
        stage.appendChild(el);
        return { el: el, inner: inner, id: s.id, vis: false, i: i };
    });

    /* ---------- Menú lateral + menú móvil ---------- */
    const num = i => String(i + 1).padStart(2, '0');
    sideList.innerHTML = SEC.map((s, i) => '<li><a href="#/' + s.id + '"><span class="n">' + num(i) + '</span><span class="t">' + esc(s.label) + '</span></a></li>').join('');
    menuList.innerHTML = SEC.map((s, i) => '<li><a href="#/' + s.id + '"><small>' + num(i) + '</small>' + esc(s.label) + '</a></li>').join('');

    let tabs = [];
    function measure() { tabs = Array.prototype.map.call(sideList.children, li => ({ top: li.offsetTop, h: li.offsetHeight })); }

    // El indicador se estira hacia la nueva pestaña y luego se encoge (como el diseño de referencia)
    function moveBar(from, to, animate) {
        const a = tabs[from], b = tabs[to];
        if (!a || !b) return;
        gsap.killTweensOf(bar);
        if (!animate || from === to || reduced()) { gsap.set(bar, { top: b.top, height: b.h }); return; }
        const tl = gsap.timeline();
        if (to > from) {
            tl.to(bar, { height: b.top + b.h - a.top, duration: .5, ease: 'expo.in' })
                .to(bar, { top: b.top, height: b.h, duration: .5, ease: 'expo.out' });
        } else {
            tl.to(bar, { top: b.top, height: a.top + a.h - b.top, duration: .5, ease: 'expo.in' })
                .to(bar, { height: b.h, duration: .5, ease: 'expo.out' });
        }
    }

    function markActive(i) {
        Array.prototype.forEach.call(sideList.querySelectorAll('a'), (a, k) => a.classList.toggle('on', k === i));
    }

    /* ---------- Hash ---------- */
    function idFromHash() {
        const m = location.hash.match(/^#\/?([\w-]+)/);
        return m ? m[1] : SEC[0].id;
    }

    /* ---------- Dibujo de las pantallas ---------- */
    function render() {
        screens.forEach(function (s) {
            const n = s.i - pos;
            const a = Math.abs(n);

            // Fuera del área visible: oculta toda la pantalla y sus hijos
            if (a >= 1) {
                s.el.classList.add('off');
                s.el.style.visibility = 'hidden';
                s.el.style.opacity = '0';
                s.vis = false;
                return;
            }

            // Pantalla visible (o en transición)
            s.el.classList.remove('off');
            s.el.style.visibility = 'visible';
            s.vis = true;

            s.el.style.transform = 'translate3d(0,' + (n * 100).toFixed(3) + '%,0)';
            s.el.style.opacity = (1 - Math.pow(a, 1.6)).toFixed(3);
            s.inner.style.transform = 'translate3d(0,' + (-n * 10).toFixed(3) + '%,0)';
        });
    }

    /* ---------- Ir a una sección ---------- */
    function hook(id, name) { const h = hooks[id]; if (h && h[name]) h[name](); }

    function go(i, instant) {
        i = clamp(i, 0, N - 1);
        if (i === index && !instant) return;
        const prev = index;
        index = i;

        if (location.hash !== '#/' + SEC[i].id) {
            if (instant) history.replaceState(null, '', '#/' + SEC[i].id);
            else location.hash = '#/' + SEC[i].id;
        }
        markActive(i);
        moveBar(prev, i, !instant);
        if (menuOpen) toggleMenu(false);

        const dist = Math.abs(i - pos);
        const dur = (instant || reduced()) ? 0 : Math.min(S.transitionSeconds * (0.6 + 0.2 * dist), 2.4);

        gsap.to(bg, { backgroundColor: SEC[i].color, duration: dur * 0.9, ease: 'power2.inOut', overwrite: true });
        if (tween) tween.kill();
        hook(SEC[i].id, 'enter');

        if (dur === 0) {
            state.pos = pos = i; render(); busy = false;
            if (prev !== i) hook(SEC[prev].id, 'leave');
            return;
        }
        busy = true;
        tween = gsap.to(state, {
            pos: i, duration: dur, ease: 'power4.inOut',
            onUpdate: function () { pos = state.pos; render(); },
            onComplete: function () {
                pos = i; render(); busy = false;
                lockUntil = performance.now() + S.wheelCooldownMs;
                SEC.forEach((s, k) => { if (k !== index) hook(s.id, 'leave'); });
            }
        });
    }

    window.addEventListener('hashchange', function () {
        const i = SEC.findIndex(s => s.id === idFromHash());
        if (i > -1 && i !== index) go(i);
    });

    /* ---------- Entradas: rueda, teclado, toque ---------- */
    function canScroll(inner, dir) {
        if (inner.scrollHeight <= inner.clientHeight + 1) return false;
        return dir > 0 ? inner.scrollTop + inner.clientHeight < inner.scrollHeight - 2 : inner.scrollTop > 0;
    }

    let wheelAcc = 0, wheelT = 0;
    window.addEventListener('wheel', function (e) {
        if (menuOpen || modalOpen) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;          // gesto horizontal: lo usan los carruseles
        const dir = Math.sign(e.deltaY);
        if (!dir) return;
        if (canScroll(screens[index].inner, dir)) return;             // la sección es más alta que la pantalla: scroll normal
        e.preventDefault();
        if (busy || performance.now() < lockUntil) return;
        wheelAcc += e.deltaY;
        clearTimeout(wheelT);
        wheelT = setTimeout(function () { wheelAcc = 0; }, 160);
        if (Math.abs(wheelAcc) > 40) { go(index + Math.sign(wheelAcc)); wheelAcc = 0; }
    }, { passive: false });

    window.addEventListener('keydown', function (e) {
        if (modalOpen) { if (e.key === 'Escape') closeModal(); return; }
        if (menuOpen) { if (e.key === 'Escape') toggleMenu(false); return; }
        const t = e.target && e.target.tagName;
        if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
        const inner = screens[index].inner;
        let dir = 0;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
        else if (e.key === 'Home') { e.preventDefault(); go(0); return; }
        else if (e.key === 'End') { e.preventDefault(); go(N - 1); return; }
        if (!dir) return;
        e.preventDefault();
        if (canScroll(inner, dir)) { inner.scrollBy({ top: dir * 120, behavior: 'smooth' }); return; }
        if (!busy) go(index + dir);
    });

    let tx = 0, ty = 0, tst = 0;
    window.addEventListener('touchstart', function (e) {
        if (menuOpen || modalOpen) return;
        tx = e.touches[0].clientX; ty = e.touches[0].clientY; tst = screens[index].inner.scrollTop;
    }, { passive: true });
    window.addEventListener('touchend', function (e) {
        if (menuOpen || modalOpen || busy) return;
        const c = e.changedTouches[0], dx = tx - c.clientX, dy = ty - c.clientY;
        if (Math.abs(dy) < 55 || Math.abs(dy) < Math.abs(dx) * 1.2) return;   // solo gestos verticales
        const inner = screens[index].inner, dir = Math.sign(dy);
        if (inner.scrollTop !== tst) return;                                   // se estuvo desplazando dentro de la sección
        if (canScroll(inner, dir)) return;
        go(index + dir);
    }, { passive: true });

    /* ---------- Menú móvil (círculo que crece desde el botón) ---------- */
    function toggleMenu(open) {
        if (open === menuOpen) return;
        menuOpen = open;
        burger.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', open);
        menu.setAttribute('aria-hidden', !open);
        const r = burger.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
        gsap.killTweensOf(menu);
        if (open) {
            gsap.set(menu, { visibility: 'visible' });
            gsap.fromTo(menu, { clipPath: 'circle(0px at ' + cx + 'px ' + cy + 'px)' }, { clipPath: 'circle(' + R + 'px at ' + cx + 'px ' + cy + 'px)', duration: 1, ease: 'expo.inOut' });
            gsap.fromTo(menu.querySelectorAll('li'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .05, delay: .45 });
        } else {
            gsap.to(menu, { clipPath: 'circle(0px at ' + cx + 'px ' + cy + 'px)', duration: .8, ease: 'expo.inOut', onComplete: function () { gsap.set(menu, { visibility: 'hidden' }); } });
        }
    }
    burger.addEventListener('click', function () { toggleMenu(!menuOpen); });

    /* ---------- Modal de video ---------- */
    function ytId(s) {
        s = String(s || '').trim();
        let m = s.match(/youtu\.be\/([\w-]{11})/) || s.match(/[?&]v=([\w-]{11})/) ||
            s.match(/youtube\.com\/(?:shorts|embed|live)\/([\w-]{11})/);
        if (m) return m[1];
        return /^[\w-]{11}$/.test(s) ? s : '';
    }

    function openVideo(item) {
        const src = typeof item === 'string' ? item : (item && item.videoSrc) || '';
        if (!src) return;
        if (/tiktok\.com/i.test(src)) { window.open(src, '_blank', 'noopener,noreferrer'); return; }   // TikTok no se puede incrustar bien
        const id = ytId(src);
        if (!id) { window.open(src, '_blank', 'noopener,noreferrer'); return; }
        modalBox.classList.toggle('vertical', /\/shorts\//i.test(src));
        modalBox.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen title="Reproductor de video"></iframe>';
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        modalOpen = true;
    }

    function closeModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        modalOpen = false;
        modalBox.innerHTML = '';                      // detiene el audio y el video
    }
    $('#modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

    /* ---------- Arranque ---------- */
    function start() {
        screens.forEach(function (s) {
            const f = factories[s.id];
            if (f) { hooks[s.id] = f(s.inner) || {}; }
            else {
                const k = SEC[s.i];
                s.inner.innerHTML = '<div class="ph"><span>' + num(s.i) + '</span><h2>' + esc(k.label) + '</h2><p>Esta sección se construye en la siguiente parte.</p></div>';
            }
        });
        measure();
        const first = Math.max(0, SEC.findIndex(s => s.id === idFromHash()));
        index = first; pos = state.pos = first;
        gsap.set(bg, { backgroundColor: SEC[first].color });
        markActive(first);
        moveBar(first, first, false);
        history.replaceState(null, '', '#/' + SEC[first].id);
        render();
        hook(SEC[first].id, 'enter');

        window.addEventListener('resize', function () {
            measure(); moveBar(index, index, false); render();
            SEC.forEach(s => hook(s.id, 'resize'));
        });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); moveBar(index, index, false); });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();