/* ====================================================================
   NOMMAD WEDDINGS — site interactions: i18n, pricing tabs, nav, reveals
   ==================================================================== */
(function () {
  'use strict';

  // ---- contact details (edit these to the studio's real ones) ----
  var WHATSAPP = '5210000000000';   // TODO: replace with real number (country code + number)
  var EMAIL    = 'hello@nommadweddings.com'; // TODO: replace with real email

  // ----------------------------------------------------------------
  // i18n dictionary
  // ----------------------------------------------------------------
  var I18N = {
    en: {
      nav_home: 'Home', nav_work: 'Work', nav_pricing: 'Pricing', nav_about: 'About', nav_contact: 'Contact',
      hero_tag: 'It will be an honor to be with you on that special day.',
      scroll: 'Scroll',
      about_eyebrow: 'About us',
      about_h: 'The story behind every frame',
      about_p1: 'We seek to capture the essence of love of that special day, in every single image.',
      about_p2: 'Because a photograph is more than an image — it is the story that transcends time, remembering its essence into eternity.',
      val1_h: 'Why details matter',
      val1_p: 'Details make this special day. That is why we seek to immortalize each one as an unforgettable memory.',
      val2_h: 'Something about him & her',
      val2_p: 'Every couple has its own light. We follow it, quietly, so each portrait feels like the two of you — and no one else.',
      val3_h: 'Details for eternity',
      val3_p: 'From the save the date to the last dance, we craft a complete story you will return to for the rest of your lives.',
      work_h: 'Selected work', work_sub: 'Real weddings, told honestly.',
      price_h: 'Pricing plans', price_sub: 'Choose how you want to remember it.',
      tab_photo: 'Photo', tab_video: 'Video', tab_both: 'Photo & Video',
      badge_popular: 'Most chosen',
      crew_2p: 'Two photographers', crew_2v: 'Two videographers',
      crew_1p1v: 'One photographer & one videographer',
      crew_1p2v: 'One photographer & two videographers',
      crew_2p2v: 'Two photographers & two videographers',
      f_save: 'Save the Date',
      f_cover: 'Photo coverage of the complete event',
      f_vcover: 'Video coverage of the complete event',
      f_gallery12: 'Digital gallery available for 12 months',
      f_gallery1y: 'Digital gallery available for 1 year',
      f_book: 'Luxury photo book (110 printed photos)',
      f_analog10: '10 analog printed photos',
      f_teaser: 'Teaser wedding film (3–5 min)',
      f_reel: '1 wedding reel (1 min)',
      f_film: 'Wedding film (10–20 min)',
      f_hl3: 'Highlight video (3 min)',
      f_hl35: 'Highlight video (3–5 min)',
      f_long: 'Long video (25–45 min)',
      cta_choose: 'Choose plan',
      price_note: '* Prices in Mexican pesos (MXN), valid for the 2026 season. Travel for destination weddings quoted separately.',
      contact_h: "Let's tell your story",
      contact_sub: 'It will be an honor to be with you on that special day.',
      contact_wa: 'Write us on WhatsApp', contact_mail: 'Send an email',
      theme_label: 'Base color',
      proj_eyebrow: 'The story',
      proj_p1: 'A quiet study of light and emotion, captured across an unrepeatable day. Every frame holds a gesture, a glance, a detail that will never happen exactly the same way again.',
      proj_p2: 'This is how we work: close enough to feel the moment, invisible enough not to interrupt it — so the memory stays true to how it felt.',
      proj_back: '← Back to gallery',
      tuner_title: 'Sphere settings',
      tuner_sep: 'Centre separation',
      tuner_size: 'Sphere size',
      tuner_speed: 'Seconds per turn',
      tuner_copy: 'Copy values',
      tuner_hint: 'Shortcut: press T to show/hide',
      footer: '© 2026 Nommad Weddings · Photography & Film'
    },
    es: {
      nav_home: 'Inicio', nav_work: 'Trabajo', nav_pricing: 'Planes', nav_about: 'Nosotros', nav_contact: 'Contacto',
      hero_tag: 'Será un honor acompañarte en ese día tan especial.',
      scroll: 'Desliza',
      about_eyebrow: 'Nosotros',
      about_h: 'La historia detrás de cada imagen',
      about_p1: 'Buscamos capturar la esencia del amor de ese día tan especial, en cada imagen.',
      about_p2: 'Porque una fotografía es más que una imagen — es la historia que trasciende el tiempo, recordando su esencia hasta la eternidad.',
      val1_h: 'Por qué los detalles importan',
      val1_p: 'Los detalles hacen este día especial. Por eso buscamos inmortalizar cada uno como un recuerdo inolvidable.',
      val2_h: 'Algo sobre él y ella',
      val2_p: 'Cada pareja tiene su propia luz. La seguimos, en silencio, para que cada retrato sean ustedes dos — y nadie más.',
      val3_h: 'Detalles para la eternidad',
      val3_p: 'Desde el save the date hasta el último baile, creamos una historia completa a la que volverán por el resto de sus vidas.',
      work_h: 'Trabajo seleccionado', work_sub: 'Bodas reales, contadas con honestidad.',
      price_h: 'Planes y precios', price_sub: 'Elige cómo quieres recordarlo.',
      tab_photo: 'Foto', tab_video: 'Video', tab_both: 'Foto y Video',
      badge_popular: 'Más elegido',
      crew_2p: 'Dos fotógrafos', crew_2v: 'Dos videógrafos',
      crew_1p1v: 'Un fotógrafo y un videógrafo',
      crew_1p2v: 'Un fotógrafo y dos videógrafos',
      crew_2p2v: 'Dos fotógrafos y dos videógrafos',
      f_save: 'Save the Date',
      f_cover: 'Cobertura fotográfica del evento completo',
      f_vcover: 'Cobertura en video del evento completo',
      f_gallery12: 'Galería digital disponible por 12 meses',
      f_gallery1y: 'Galería digital disponible por 1 año',
      f_book: 'Photo book de lujo (110 fotos impresas)',
      f_analog10: '10 fotos análogas impresas',
      f_teaser: 'Teaser wedding film (3–5 min)',
      f_reel: '1 reel de boda (1 min)',
      f_film: 'Wedding film (10–20 min)',
      f_hl3: 'Video highlight (3 min)',
      f_hl35: 'Video highlight (3–5 min)',
      f_long: 'Video largo (25–45 min)',
      cta_choose: 'Elegir plan',
      price_note: '* Precios en pesos mexicanos (MXN), válidos para la temporada 2026. El traslado para bodas destino se cotiza por separado.',
      contact_h: 'Contemos tu historia',
      contact_sub: 'Será un honor acompañarte en ese día tan especial.',
      contact_wa: 'Escríbenos por WhatsApp', contact_mail: 'Enviar un correo',
      theme_label: 'Color base',
      proj_eyebrow: 'La historia',
      proj_p1: 'Un estudio sereno de luz y emoción, capturado a lo largo de un día irrepetible. Cada imagen guarda un gesto, una mirada, un detalle que jamás volverá a ocurrir exactamente igual.',
      proj_p2: 'Así trabajamos: lo bastante cerca para sentir el momento, lo bastante invisibles para no interrumpirlo — para que el recuerdo siga siendo fiel a lo que se sintió.',
      proj_back: '← Volver a la galería',
      tuner_title: 'Ajuste de la esfera',
      tuner_sep: 'Separación del centro',
      tuner_size: 'Tamaño de la esfera',
      tuner_speed: 'Segundos por vuelta',
      tuner_copy: 'Copiar valores',
      tuner_hint: 'Atajo: tecla T para mostrar/ocultar',
      footer: '© 2026 Nommad Weddings · Fotografía y Film'
    }
  };

  var lang = (navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';

  function applyLang(l) {
    lang = l;
    document.documentElement.lang = l;
    var dict = I18N[l];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] != null) el.innerHTML = dict[key];
    });
    document.querySelectorAll('.lang-toggle span[data-lang]').forEach(function (s) {
      s.classList.toggle('active', s.getAttribute('data-lang') === l);
    });
    // refresh contact links (text may have changed; hrefs stay)
    setContactLinks();
  }

  function setContactLinks() {
    var msg = lang === 'es'
      ? 'Hola Nommad, me gustaría información sobre sus planes de boda.'
      : 'Hi Nommad, I would love information about your wedding plans.';
    var wa = document.getElementById('wa-btn');
    var mail = document.getElementById('mail-btn');
    if (wa) wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + EMAIL + '?subject=' +
      encodeURIComponent(lang === 'es' ? 'Consulta de boda' : 'Wedding inquiry') +
      '&body=' + encodeURIComponent(msg);
  }

  function bindLangToggle(id) {
    var t = document.getElementById(id);
    if (!t) return;
    t.querySelectorAll('span[data-lang]').forEach(function (s) {
      s.addEventListener('click', function () { applyLang(s.getAttribute('data-lang')); });
    });
  }

  // ----------------------------------------------------------------
  // base-color toggle (cream <-> white)
  // ----------------------------------------------------------------
  function initThemeToggle() {
    function toggle() { document.body.classList.toggle('theme-white'); }
    ['theme-toggle', 'theme-toggle-m'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('click', toggle);
    });
  }

  // ----------------------------------------------------------------
  // pricing tabs
  // ----------------------------------------------------------------
  function initTabs() {
    var tabs = document.querySelectorAll('#tabs .tab');
    var sets = document.querySelectorAll('.plan-set');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-set');
        tabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
        sets.forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-set') === name); });
      });
    });
  }

  // ----------------------------------------------------------------
  // mobile menu
  // ----------------------------------------------------------------
  function initMobileMenu() {
    var ham = document.getElementById('hamburger');
    var menu = document.getElementById('mobile-menu');
    if (!ham || !menu) return;
    function close() { menu.classList.remove('open'); ham.classList.remove('open'); }
    ham.addEventListener('click', function () {
      menu.classList.contains('open') ? close() : (menu.classList.add('open'), ham.classList.add('open'));
    });
    menu.querySelectorAll('.m-link').forEach(function (l) { l.addEventListener('click', close); });
  }

  // ----------------------------------------------------------------
  // nav links: if the photo detail is open, close it (like "back to
  // gallery") before navigating to the chosen section.
  // ----------------------------------------------------------------
  function initNavDetailGuard() {
    function go(hash) {
      if (!hash || hash === '#') return;
      var target = document.querySelector(hash);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
    function handler(e) {
      var hero = window.NommadHero;
      if (hero && hero.isDetailOpen()) {
        e.preventDefault();
        var hash = this.getAttribute('href');
        // Close the detail the same way "back to gallery" does, then navigate.
        hero.closeDetail().then(function () {
          // #hero just returns to the orbit (detail already closed) — no scroll needed.
          if (hash && hash !== '#hero') go(hash);
        });
      }
    }
    document.querySelectorAll('.nav-link, .m-link, .nav-brand, .nav-brand-mobile')
      .forEach(function (l) { l.addEventListener('click', handler); });
  }

  // ----------------------------------------------------------------
  // solid nav after hero + reveal on scroll
  // ----------------------------------------------------------------
  function initScrollFx() {
    var nav = document.getElementById('nav');
    var hero = document.getElementById('hero');
    window.addEventListener('scroll', function () {
      var past = window.scrollY > (hero.offsetHeight - 90);
      nav.classList.toggle('solid', past);
    }, { passive: true });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal-up').forEach(function (el) { io.observe(el); });
  }

  // ----------------------------------------------------------------
  // init
  // ----------------------------------------------------------------
  function init() {
    bindLangToggle('lang-toggle');
    bindLangToggle('lang-toggle-m');
    applyLang(lang);
    initThemeToggle();
    initTabs();
    initMobileMenu();
    initNavDetailGuard();
    initScrollFx();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
