

/* ==========================================================================
   ANILLO 3D DE MINIATURAS (fondo del hero)
   Las tarjetas están sobre un cilindro y la cámara está en su centro, así cada
   tarjeta mira exactamente a la cámara. Usa las miniaturas de projects.js.
   ========================================================================== */
(function () {
    'use strict';
    const hero = document.getElementById('inicio');
    const ring = document.getElementById('rh-ring');
    if (!hero || !ring) return;

    /* ---------- Configuración que puedes editar ---------- */
    const CARD_W = 140, CARD_H = 250;   // tamaño de cada tarjeta (vertical 9:16). Para horizontal: 240 x 135
    const N = 36;                       // tarjetas en el anillo (se repiten tus miniaturas si hay menos)
    const CULL = 62;                    // ángulo máximo visible a cada lado (grados)
    const SPEED = 1.9;                  // grados por segundo
    const CW = 1172, CH = 657;          // lienzo del anillo (diseño)

    /* Matemática del anillo: separación entre tarjetas = ancho * 1.08.
       Radio R = separación / ángulo (rad). Perspectiva = R => cámara en el centro. */
    const STEP = 360 / N;
    const R = Math.round(CARD_W * 1.08 / (STEP * Math.PI / 180));
    const CY = CH / 2;                  // altura del centro de las tarjetas
    const HORIZON = CY + CARD_H * 1.0;  // la cámara mira desde abajo => bordes superiores inclinados

    const data = (typeof PORTFOLIO_DATA !== 'undefined' ? PORTFOLIO_DATA : [])
        .filter(d => d && d.thumbnail)
        .slice()
        .sort((a, b) => a.order - b.order);

    /* ---------- Estrellas ---------- */
    function stars(el, n, blur, amin, amax) {
        if (!el) return;
        const s = [];
        for (let i = 0; i < n; i++) {
            s.push((Math.random() * 100).toFixed(1) + 'vw ' + (Math.random() * 100).toFixed(1) + 'vh ' + blur + 'px 0 rgba(255,255,255,' + (amin + Math.random() * (amax - amin)).toFixed(2) + ')');
        }
        el.style.boxShadow = s.join(',');
    }
    stars(document.getElementById('rh-stA'), 150, 0, .05, .30);
    stars(document.getElementById('rh-stB'), 18, 1.2, .35, .70);

    if (!data.length) return;           // sin miniaturas: queda solo el fondo estrellado

    /* ---------- Escala del lienzo para cubrir el hero ---------- */
    const wrap = hero.querySelector('.rh-ringwrap');
    function fit() {
        const k = Math.max(hero.clientWidth / 1100, hero.clientHeight / 620);
        wrap.style.setProperty('--k', k.toFixed(4));
    }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(hero);
    else window.addEventListener('resize', fit);

    /* ---------- Construcción de tarjetas ---------- */
    ring.style.perspective = R + 'px';
    ring.style.perspectiveOrigin = (CW / 2) + 'px ' + HORIZON + 'px';

    const cards = [];
    for (let i = 0; i < N; i++) {
        const d = data[i % data.length];
        const el = document.createElement('div');
        el.className = 'rh-card';
        el.style.width = CARD_W + 'px';
        el.style.height = CARD_H + 'px';
        el.style.top = CY + 'px';
        el.style.margin = (-CARD_H / 2) + 'px 0 0 ' + (-CARD_W / 2) + 'px';
        el.style.visibility = 'hidden';
        const img = new Image();
        img.alt = '';
        img.draggable = false;
        img.decoding = 'async';
        img.src = d.thumbnail;
        img.addEventListener('error', () => { img.style.display = 'none'; });   // queda el degradado de respaldo
        el.appendChild(img);
        ring.appendChild(el);
        cards.push({ el, vis: false });
    }

    /* ---------- Colocación ---------- */
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let phase = -2, last = 0, raf = 0, running = false;

    function place() {
        for (let i = 0; i < N; i++) {
            const c = cards[i];
            const a = (((i * STEP + phase) % 360) + 540) % 360 - 180;   // ángulo con signo, -180..180
            const abs = Math.abs(a);
            if (abs > CULL) {                                            // oculta la parte de atrás
                if (c.vis) { c.el.style.visibility = 'hidden'; c.vis = false; }
                continue;
            }
            if (!c.vis) { c.el.style.visibility = 'visible'; c.vis = true; }
            const r = a * Math.PI / 180, cs = Math.cos(r);
            c.el.style.transform = 'translate3d(' + (R * Math.sin(r)).toFixed(2) + 'px,0,' + (R * (1 - cs)).toFixed(2) + 'px) rotateY(' + (-a).toFixed(3) + 'deg)';
            c.el.style.filter = 'brightness(' + (0.85 * (0.6 + 0.4 * cs)).toFixed(3) + ')';
            c.el.style.opacity = Math.min(1, (CULL - abs) / 12).toFixed(3);   // se desvanece al llegar al borde
        }
    }

    function tick(t) {
        if (!running) return;
        const dt = Math.min((t - (last || t)) / 1000, .1);
        last = t;
        // Giro continuo, nunca se reinicia. Si el sistema pide "reducir movimiento" NO se congela:
        // gira más lento (35%) para que el fondo siga vivo sin marear.
        phase -= (reduce.matches ? SPEED * 0.35 : SPEED) * dt;
        place();
        raf = requestAnimationFrame(tick);
    }

    function start() {
        if (running) return;
        running = true; last = 0;
        raf = requestAnimationFrame(tick);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }

    place();
    start();

    /* Pausa cuando no se ve el hero o la pestaña está en segundo plano (y evita saltos al volver) */
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { es[0].isIntersecting ? start() : stop(); }, { threshold: 0 }).observe(hero);
    }
})();