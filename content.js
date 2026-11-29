/* ---------- content.js ---------- */
/* ---------- Datos generales ---------- */
const SITE = {
    brand: 'BEYMARVR',                       // texto del logo: <CORTAR/>
    whatsapp: '59175254640',               // número de WhatsApp (sin +)
    socials: [
        { name: 'YouTube', url: 'https://www.youtube.com/@beymarvrg' },
        { name: 'Instagram', url: 'https://www.instagram.com/beymarvrg/' },
        { name: 'TikTok', url: 'https://www.tiktok.com/@beymarvrgamer' }
    ],
    // Genera el link de WhatsApp con un mensaje ya escrito
    wa: function (msg) { return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(msg); }
};

/* ---------- Comportamiento ---------- */
const SETTINGS = {
    transitionSeconds: 1.3,                // duración de la transición entre secciones
    wheelCooldownMs: 450,                  // pausa entre cambios con la rueda del mouse
    respectReducedMotion: false            // true = respetar "reducir movimiento" del sistema
};

/* ---------- Secciones del menú lateral (orden del boceto) ----------
   color = color de fondo de esa sección (el fondo cambia suave al navegar) */
const SECTIONS = [
    { id: 'inicio', label: 'Inicio', color: '#0a1a3f' },   /* azul noche */
    { id: 'youtube', label: 'YouTube', color: '#7a0f1f' },   /* rojo vino */
    { id: 'shorts', label: 'Shorts', color: '#4a1a8c' },   /* violeta */
    { id: 'proceso', label: 'Cómo trabajo', color: '#0b5a63' },   /* turquesa oscuro */
    { id: 'sobre-mi', label: 'Sobre mí', color: '#1e3fa8' },   /* azul real */
    { id: 'testimonios', label: 'Testimonios', color: '#8a2a6b' },   /* magenta */
    { id: 'logros', label: 'Logros', color: '#1d8e43ff' },   /* verde esmeralda */
    { id: 'servicios', label: 'Servicios', color: '#012632ff' },   /* naranja quemado */
    { id: 'gta', label: 'GTA VI', color: '#12062b' }    /* GTA tiene su propio fondo */
];

/* ==========================================================================
   1. INICIO
   ========================================================================== */
const INICIO = {
    badge: 'Disponible',          // déjalo '' para ocultarlo
    title: ['Tus ideas y tu', 'Merecen ser vistas'],
    subtitle: 'Creador de contenido y Editor de videos a tu servicio',
    btnWorks: 'Trabajos',
    worksTarget: 'youtube',                              // a qué sección lleva el botón
    btnContact: 'Contáctame',
    contactMsg: 'Hola Beymar, vi tu portafolio y me gustaría ponerme en contacto contigo.'
};

/* ==========================================================================
   2. VIDEOS  (alimentan el fondo 3D del inicio y los carruseles)
   Para agregar/quitar un video: copia un bloque, cámbialo, y listo.
     type  : 'long'  = video largo horizontal (sección YouTube)
             'short' = vertical: Reels / Shorts / TikTok (sección Shorts)
     tema  : categoría del filtro. Escribe el nombre que quieras (Gaming,
             Negocios, Vlogs...). Los botones del filtro se crean solos.
     thumbnail : ruta de la miniatura
     videoSrc  : link del video (YouTube, Shorts o TikTok)
   ========================================================================== */
const VIDEOS = [
    { id: 'v001', order: 1, type: 'long', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://youtu.be/soYCvMfDbfM', thumbnail: 'assets/gaming1.png', tag: 'YouTube / Dinámica', title: 'EL COMBO GAMING DEFINITIVO CALIDAD-PRECIO Ryzen 7 5800X + RTX 5060', description: 'Vídeo dinámico promocionando Ryzen 7 5800X + RTX 5060, con efectos de zoom y música sin copyright' },
    { id: 'v002', order: 2, type: 'short', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/4971g6N5I1o?feature=share', thumbnail: 'assets/terreno.jfif', tag: 'YouTube Shorts', title: 'Video para promocionar servicios de compra de terrenos', description: 'Video dinámico promocionando terrenos en venta, con efectos de zoom y música sin copyright.' },
    { id: 'v003', order: 3, type: 'long', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://youtu.be/UX7Zvnw0SPg', thumbnail: 'assets/alexmini.jpeg', tag: 'YouTube', title: 'Video Gaming de Photomaly TERROR', description: 'Video de entretenimiento sobre el juego de terror Photomaly del streamer ALEX.' },
    { id: 'v004', order: 4, type: 'short', tema: 'Edición', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/0iednZ3lSpU?feature=share', thumbnail: 'assets/edi.jpeg', tag: 'Reels / Shorts', title: 'El 80% de los videos VIRALES son por su EDICIÓN', description: 'Video vertical editado dinámicamente con efectos de zoom y subtítulos para retención máxima.' },
    { id: 'v005', order: 5, type: 'short', tema: 'Motivación', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/0XSYmsLWKp0?feature=share', thumbnail: 'assets/mo1.jfif', tag: 'Reels / TikTok', title: 'MEJORA PERSONAL Y DISCIPLINA', description: 'Video dinámico con motion graphics básico sobre mejora personal y disciplina, editado con efectos de zoom y B-roll para retención máxima.' },
    { id: 'v006', order: 6, type: 'long', tema: 'Entretenimiento', videoType: 'youtube', videoSrc: 'https://youtu.be/PUe4PNCtwGo?si=9uNdUwRMO1TVRisY', thumbnail: 'assets/bolivia.png', tag: 'YouTube / Entretenimiento', title: 'La vida de un Boliviano', description: 'Un video que muestra la vida cotidiana de un boliviano, sus costumbres, tradiciones y su cultura.' },
    { id: 'v007', order: 7, type: 'short', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://www.tiktok.com/@tamaravespa_gimac/video/7685138196203638034', thumbnail: 'assets/tamara.png', tag: 'TikTok', title: 'LOS MEJORES departamentos en venta de SCZ', description: 'Un video que muestra los mejores departamentos en venta en Santa Cruz, Bolivia.' },
    { id: 'v008', order: 8, type: 'short', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://www.tiktok.com/@tamaravespa_gimac/video/7671002397946514695', thumbnail: 'assets/tamara1.jfif', tag: 'TikTok', title: 'Departamento en Edificio Essenzia GIMAC', description: 'Un video que muestra un complejo en alquiler en la ciudad de Santa Cruz, Bolivia.' },
    { id: 'v009', order: 9, type: 'short', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://www.tiktok.com/@beymarvrgamer/video/7684139303760432405', thumbnail: 'assets/ded.png', tag: 'TikTok / Short', title: 'Solicitud para entrar al DEDSAFIO', description: 'Un video de humor y entretenimiento para solicitar entrar a un evento de Minecraft.' },
    { id: 'v010', order: 10, type: 'short', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://www.tiktok.com/@beymarvrgamer/video/7673305700466019604', thumbnail: 'assets/logo army yo.png', tag: 'TikTok / Short', title: 'ENTRETENIMIENTO MINECRAFT TIKTOK', description: 'Video en el que se trolea en Minecraft; un video más para entretenimiento.' },
    { id: 'v011', order: 11, type: 'long', tema: 'Entretenimiento', videoType: 'youtube', videoSrc: 'https://youtu.be/QSqI0EpsZYk?si=O2eJ_8s1KRgTQdsv', thumbnail: 'assets/pre.png', tag: 'YouTube', title: 'ASÍ ES LA PREMILITAR EN BOLIVIA', description: 'Video de entretenimiento sobre el servicio premilitar en Bolivia.' },
    { id: 'v012', order: 12, type: 'long', tema: 'Entretenimiento', videoType: 'youtube', videoSrc: 'https://youtu.be/8mysLCFDNgY?si=NCgcXfW_MDXEH_v2', thumbnail: 'assets/otaku.png', tag: 'YouTube', title: 'LOS OTAKUS...', description: 'Video de entretenimiento sobre el ser OTAKU.' },
    { id: 'v013', order: 13, type: 'short', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/OVl7tWcRvUM?feature=share', thumbnail: 'assets/clip1.jpeg', tag: 'TikTok', title: 'CLIP DE STREAMING', description: 'TikTok y YouTube Shorts editados para entretenimiento personal de streaming.' },
    { id: 'v014', order: 14, type: 'short', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/DZeeWgfJkxY?feature=share', thumbnail: 'assets/clip2.jpg', tag: 'TikTok / Short', title: 'TikTok de Streaming Gaming', description: 'TikTok editado para entretenimiento personal de streaming con amigos.' },
    { id: 'v015', order: 15, type: 'long', tema: 'Gaming', videoType: 'youtube', videoSrc: 'https://youtu.be/tgGLDmLve8Y', thumbnail: 'assets/peak.jpeg', tag: 'YouTube', title: 'El peor equipo de escalada', description: 'Video de humor y entretenimiento sobre escalada en PEAK con amigos.' },
    { id: 'v016', order: 16, type: 'short', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/gBwbDhuSCJo?feature=share', thumbnail: 'assets/ecuador.jpeg', tag: 'TikTok', title: 'VIDEO VLOG EMPRENDIMIENTO', description: 'Video vlog sobre emprendimiento en Ecuador.' },
    { id: 'v017', order: 17, type: 'short', tema: 'Podcast', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/tULw4kV00BM?feature=share', thumbnail: 'assets/podcast.jpeg', tag: 'TikTok', title: 'VIDEO DE PODCAST', description: 'Clip de podcast con motion graphics para motion design y edición de calidad.' },
    { id: 'v018', order: 18, type: 'short', tema: 'Motivación', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/4q7Vufz3fAY?feature=share', thumbnail: 'assets/mo2.jpeg', tag: 'TikTok', title: 'MOTIVACIÓN Y CONSEJOS', description: 'Video editado con motion graphics medio para contenido de motivación y consejos.' },
    { id: 'v019', order: 19, type: 'short', tema: 'Motivación', videoType: 'youtube', videoSrc: 'https://youtube.com/shorts/v5yJCffcSMw?feature=share', thumbnail: 'assets/mo3.jpeg', tag: 'TikTok', title: 'Consejos y Desarrollo Personal', description: 'Video editado con motion graphics básico para contenido de motivación y consejos.' },
    { id: 'v020', order: 20, type: 'long', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://youtu.be/anfTO27Selc', thumbnail: 'assets/pc2.jpeg', tag: 'YouTube', title: 'FORTNITE +180 FPS y COUNTER-STRIKE 2 +200 FPS Xeon 2680 v4 + GTX 1650', description: 'Video para mostrar los gráficos y rendimiento de mi PC con Intel Xeon 2680 v4 y GTX 1650' },
    { id: 'v021', order: 21, type: 'short', tema: 'Negocios', videoType: 'youtube', videoSrc: 'https://www.tiktok.com/@tamaravespa_gimac/video/7668832044557798674', thumbnail: 'assets/tamara2.jpg', tag: 'TikTok / Reel', title: 'Departamento SCZ GIMAC', description: 'Video vertical editado dinámicamente con efectos de zoom para la promoción de departamentos en alquiler.' },
    { id: 'v022', order: 22, type: 'long', tema: 'Entretenimiento', videoType: 'youtube', videoSrc: 'https://youtu.be/1Wljhl6gxrM', thumbnail: 'assets/mercado.png', tag: 'YouTube', title: 'Por esto NO VOY a los SUPERMERCADOS en mi PAÍS', description: 'Video de Entretenimiento sobre los supermercados en Bolivia.' },
    { id: 'v023', order: 23, type: 'long', tema: 'Challenge', videoType: 'youtube', videoSrc: 'https://www.youtube.com/watch?v=-y97eiUAW0M', thumbnail: 'assets/MiniaturaDuke.png', tag: 'YouTube', title: 'PROBAMOS las PATATAS más PICANTES de Action 🌶️🔥', description: 'Challenge probando snacks picantes con puntuacion' },
    { id: 'v024', order: 24, type: 'long', tema: 'Entretenimiento', videoType: 'youtube', videoSrc: 'https://www.youtube.com/watch?v=-a7yRm9nkyU', thumbnail: 'assets/santo.png', tag: 'YouTube', title: 'el DIA DE MUERTOS Boliviano xD', description: 'Video de Entretenimiento sobre los supermercados en Bolivia.' }

];

/* ==========================================================================
   DESDE AQUÍ: contenido de las secciones que se construyen en las
   siguientes partes (ya guardado para que no se pierda nada).
   ========================================================================== */

/* ---------- 3. CÓMO TRABAJO (3 pasos con imagen) ---------- */
const PROCESO = {
    title: 'Cómo trabajo',
    steps: [
        { img: 'assets/proceso1.jpg', title: '1. Hablamos de tu idea', text: 'Me cuentas que tipo de contenido, edicion, formato deseas y me pasas tu material en bruto.' },
        { img: 'assets/proceso2.jpg', title: '2. Edito y doy ritmo', text: 'Cortes, zooms, musica y chambeare segun lo que quedemos en cuanto a tu contenido.' },
        { img: 'assets/proceso3.jpg', title: '3. Entrega y ajustes', text: 'Recibes el video, pides cambios (segun lo que se hable) y lo dejamos listo para publicar.' }
    ]
};

/* ---------- 4. SOBRE MÍ ---------- */
const SOBRE_MI = {
    title: 'Sobre mí',
    heading: 'Que ondaaa!',
    photo: 'assets/foto.webp',                                   // tu foto
    video: 'https://youtu.be/KwEudPJSdHQ',                    // video de presentación (se abre en el modal)
    text: [
        'K hubo, me llamo Beymar y soy un creador de contenido y editor de Videos :D con una comunidad bonica en YouTube. Me gusta tanto la creacion como la edicion de contenido! es algo que desde chico siempre me gusto y que gracias a dios ahora se dedica a esto. Me adapto fácilmente a cualquier nicho buscando que el contenido conecte con las gente!.'
    ],
    stats: [{ n: '4+', label: 'Años de experiencia' }, { n: '30+', label: 'Proyectos creados' }],
    skills: [
        { name: 'CapCut Pro', pct: 95, icon: 'assets/capcut.webp' },
        { name: 'Audacity (Audio)', pct: 80, icon: 'assets/Audacity.webp' },
        { name: 'Adobe Photoshop (Miniaturas)', pct: 90, icon: '' }
    ],
    tags: ['Narrativa y ritmo', 'Diseño de sonido (SFX)', 'Subtítulos dinámicos', 'Corrección de color', 'B-roll creativo', 'Transiciones']
};

/* ---------- 5. TESTIMONIOS (carrusel automático) ---------- */
const TESTIMONIOS = {
    title: 'Lo que dicen mis clientes',
    items: [
        { name: 'Fede', role: 'Creador de contenido (vlogs)', avatar: 'assets/fede.jpg', text: 'Después de empezar a trabajar con él, mis videos mejoraron muchísimo y la calidad de mi contenido igual. La retención de mi audiencia subió notablemente.' },
        { name: 'Tamara Vespa', role: 'Agente de bienes raíces', avatar: 'assets/tamarafoto.jpeg', text: 'Buena comunicación y siempre entrega a tiempo. Mis videos inmobiliarios ahora tienen una calidad cinematográfica que destaca.' },
        { name: 'Victor', role: 'Streamer y creador gaming', avatar: 'assets/vicotr.jpg', text: 'El timing para los memes, zooms y efectos de sonido en mis partidas es insuperable. Hizo que mis videos largos se sientan súper dinámicos y entretenidos.' },
        { name: 'Jorge', role: 'Emprendedor', avatar: 'assets/jorge.jpeg', text: 'Me ayudó un montón con la edición de mis videos de YouTube y de reels, siempre está atento a los detalles y hace un buen trabajo.' }
    ]
};

/* ---------- 6. LOGROS ---------- */
const LOGROS = {
    title: 'Logros',
    big: '17K',
    bigLabel: 'SUBS',
    text: [
        'No me veo de otra cosa que no sea CREANDO CONTENIDO, es algo que tras mucho tiempo de pensarlo y buscar mi proposito en este mundo logre entender :)',
        'Este es solo el inicio de mi gran trayectoria. ¡LO JURO!'
    ],
    image: 'assets/yo.jpg',                       // imagen de tu canal (círculo)
    link: 'https://www.youtube.com/@beymarvrg'
};

/* ---------- 7. SERVICIOS Y PAQUETES ---------- */
const SERVICIOS = {
    title: 'Servicios y paquetes',
    plans: [
        {
            id: 'basico', name: 'Básico', blurb: 'Lo esencial para publicar con constancia.',
            largos: { title: 'Videos largos (YouTube)', items: ['Cortes de ritmo y silencios', 'Música libre de copyright', 'Subtítulos en momentos clave'] },
            cortos: { title: 'Videos cortos (Reels / Shorts / TikTok)', items: ['Subtítulos dinámicos', 'Zooms de retención', 'Entrega rápida (24-48 h)'] },
            cta: 'Consultar plan básico', msg: 'Hola Beymar, me interesa el plan Básico de edición.'
        },
        {
            id: 'avanzado', name: 'Avanzado', blurb: 'Edición completa para crecer más rápido.', featured: true,
            largos: { title: 'Videos largos (YouTube)', items: ['Todo lo del básico', 'B-roll y efectos de sonido', 'Miniatura gratis (Photoshop)', 'Corrección de color avanzada'] },
            cortos: { title: 'Videos cortos (Reels / Shorts / TikTok)', items: ['Todo lo del básico', 'Ganchos clave y memes', 'SFX y motion graphics', '2 rondas de revisión'] },
            cta: 'Consultar plan avanzado', msg: 'Hola Beymar, me interesa el plan Avanzado de edición.'
        },
        {
            id: 'personalizado', name: 'Personalizado', custom: true,
            blurb: 'Si necesitas algo a tu medida, lo hablamos y negociamos un precio justo para los dos.',
            cta: 'Contáctame', msg: 'Hola Beymar, quiero cotizar un servicio personalizado.'
        }
    ]
};

/* ---------- 8. PAQUETES GTA VI ---------- */
const GTA = {
    title: 'PAQUETES PARA GTA VI',
    kicker: 'Vice City edition · Edición de video',
    subtitle: 'Contenido constante cada semana. Elige el plan que mueve tu canal.',
    packs: [
        {
            tier: 'Paquete 1', name: 'Edición Básica', price: 160, longs: 3, reels: 5,
            features: ['Cortes en silencios', 'Zooms', 'Música de fondo sin copyright', 'Subtítulos en momentos clave'],
            cta: 'Quiero la Edición Básica',
            msg: 'Hola Beymar, me interesa el Paquete 1 “Edición Básica” (3 videos largos + 5 reels a la semana por $160).'
        },
        {
            tier: 'Paquete 2', name: 'Edición Pro', price: 290, longs: 6, reels: 10, pro: true, includes: 'Todo lo del paquete Básico, más:',
            features: ['Efectos de sonido (SFX)', 'Ganchos clave', 'B-roll', '2 rondas de revisión'],
            cta: 'Quiero la Edición Pro',
            msg: 'Hola Beymar, me interesa el Paquete 2 “Edición Pro” (6 videos largos + 10 reels a la semana por $290).'
        }
    ]
};

/* ---------- Textos de YOUTUBE y SHORTS ---------- */
const TRABAJOS = {
    youtube: { title: 'YouTube', sub: 'Videos largos', filterLabel: 'Filtros', all: 'Todos', cta: 'Ver video' },
    shorts: { title: 'Shorts, Reels y TikToks', sub: 'Videos verticales', filterLabel: 'Filtros', all: 'Todos', cta: 'Ver video' }
};