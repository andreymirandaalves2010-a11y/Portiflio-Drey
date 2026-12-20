/* =========================================================
   PORTFÓLIO ANDREY.DEV — site.js
   Sem bibliotecas. O scroll nativo é a fonte da verdade:
   o código só lê a posição e atualiza transform/opacity.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 0. Tema dia / noite ----------
     Claro das 5h às 17h59, escuro das 18h às 4h59.
     O botão troca o tema nesta aba até a próxima mudança automática;
     ao abrir o site de novo, vale sempre o horário. */
  var DIA = 5;
  var NOITE = 18;
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeButton = document.querySelector('.theme-toggle');
  var themeTimer = 0;

  function temaDaHora(date) {
    var h = date.getHours();
    return h >= DIA && h < NOITE ? 'light' : 'dark';
  }

  // próxima virada (5h ou 18h) depois de agora
  function proximaVirada(now) {
    var d = new Date(now);
    var h = d.getHours();
    d.setMinutes(0, 0, 0);
    if (h < DIA) d.setHours(DIA);
    else if (h < NOITE) d.setHours(NOITE);
    else { d.setDate(d.getDate() + 1); d.setHours(DIA); }
    return d.getTime();
  }

  function temaSalvo() {
    try {
      var salvo = JSON.parse(sessionStorage.getItem('tema'));
      if (salvo && salvo.ate > Date.now() && (salvo.tema === 'light' || salvo.tema === 'dark')) return salvo.tema;
      sessionStorage.removeItem('tema');
    } catch (e) {}
    return null;
  }

  function temaAtual() {
    return root.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function aplicarTema(tema) {
    root.dataset.theme = tema;
    if (themeMeta) themeMeta.content = tema === 'light' ? '#F3F6F9' : '#05070A';
    if (themeButton) {
      // interruptor: ligado = modo noite
      themeButton.setAttribute('aria-checked', tema === 'dark' ? 'true' : 'false');
      themeButton.title = tema === 'light' ? 'Modo dia (automático das 5h às 18h) — tocar para noite' : 'Modo noite (automático das 18h às 5h) — tocar para dia';
    }
  }

  // troca com animação: o tema novo se abre em círculo a partir do botão
  function trocarTema(tema, origem) {
    if (tema === temaAtual()) return;

    if (calm || document.hidden) {
      aplicarTema(tema);
      return;
    }

    if (document.startViewTransition) {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var x = origem ? origem.x : w / 2;
      var y = origem ? origem.y : 0;
      var r = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));
      var vt = document.startViewTransition(function () { aplicarTema(tema); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 700, easing: 'cubic-bezier(.76, 0, .24, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
      return;
    }

    // navegadores sem View Transitions: as cores mudam suavemente
    root.classList.add('troca-tema');
    aplicarTema(tema);
    setTimeout(function () { root.classList.remove('troca-tema'); }, 500);
  }

  // confere o tema certo agora e agenda a próxima virada
  function sincronizarTema(animar) {
    var tema = temaSalvo() || temaDaHora(new Date());
    if (animar) trocarTema(tema);
    else aplicarTema(tema);
    clearTimeout(themeTimer);
    themeTimer = setTimeout(function () { sincronizarTema(true); }, proximaVirada(Date.now()) - Date.now() + 1000);
  }

  sincronizarTema(false);

  if (themeButton) {
    themeButton.addEventListener('click', function (e) {
      var novo = temaAtual() === 'light' ? 'dark' : 'light';
      try {
        sessionStorage.setItem('tema', JSON.stringify({ tema: novo, ate: proximaVirada(Date.now()) }));
      } catch (err) {}
      var box = themeButton.getBoundingClientRect();
      // teclado (sem coordenadas): o círculo nasce no centro do botão
      var origem = e.clientX || e.clientY
        ? { x: e.clientX, y: e.clientY }
        : { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      trocarTema(novo, origem);
    });
  }

  // aba que volta do segundo plano (o celular pode ter pausado o timer)
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) sincronizarTema(true);
  });

  /* ---------- 1. Laço de scroll (um rAF por quadro, no máximo) ---------- */
  var header = document.querySelector('.header');
  var progress = document.querySelector('.progress');
  var hero = document.querySelector('.hero');
  var heroCopy = hero && hero.querySelector('.hero__copy');
  var heroVisual = hero && hero.querySelector('.hero__visual');
  var heroShade = hero && hero.querySelector('.hero__shade');
  var heroRing = hero && hero.querySelector('.hero__ring');
  var scrollCue = hero && hero.querySelector('.scroll-cue');
  var marquee = document.querySelector('.marquee');
  var marqueeSkew = marquee && marquee.querySelector('.marquee__skew');

  var lastY = -1; // lido no primeiro quadro: ler scrollY aqui forçaria um layout
  var lastP = -1;
  var skew = 0;
  var marqueeVisible = false;
  var ticking = false;
  var pageH = 1;
  var heroH = 1;
  var scrolled = null;

  /* No celular a barra do navegador aparece e some durante a rolagem e muda
     innerHeight a todo momento. A primeira tela usa 100svh, que não muda:
     medir a altura dela deixa a animação estável enquanto a barra mexe.
     As alturas chegam pelo ResizeObserver, que mede junto com o layout do
     próprio navegador: ler offsetHeight aqui forçaria um layout extra. */
  function altura(entry) {
    var box = entry.borderBoxSize && entry.borderBoxSize[0];
    return box ? box.blockSize : entry.target.getBoundingClientRect().height;
  }

  function measure() {
    heroH = hero ? Math.max(1, hero.offsetHeight) : window.innerHeight;
    pageH = Math.max(1, root.scrollHeight);
  }

  function updateHero(y) {
    var p = Math.min(1, Math.max(0, y / heroH));
    p = Math.round(p * 1000) / 1000;
    if (p === lastP) return;
    lastP = p;

    if (!calm) {
      // o texto sobe e some; o avatar desce devagar; tudo escurece sob a capa
      heroCopy.style.transform = 'translate3d(0,' + (-p * heroH * 0.16).toFixed(1) + 'px,0)';
      heroCopy.style.opacity = Math.max(0, 1 - p * 1.5).toFixed(3);
      heroVisual.style.transform = 'translate3d(0,' + (p * heroH * 0.1).toFixed(1) + 'px,0) scale(' + (1 - p * 0.08).toFixed(4) + ')';
      if (heroRing) heroRing.style.rotate = (p * 120).toFixed(1) + 'deg';
    }
    heroShade.style.opacity = (p * 0.7).toFixed(3);
    if (scrollCue) scrollCue.style.opacity = Math.max(0, 1 - p * 5).toFixed(3);
    // fora da tela: some de vez (o navegador deixa de pintar)
    hero.classList.toggle('is-gone', p >= 1);
  }

  function update() {
    ticking = false;
    var y = Math.max(0, window.scrollY);
    if (lastY < 0) lastY = y;

    // barra de progresso de leitura
    var docH = Math.max(1, pageH - window.innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, y / docH).toFixed(4) + ')';

    // fundo da navbar só depois de sair do topo (só mexe no DOM quando muda)
    var isScrolled = y > 24;
    if (isScrolled !== scrolled) {
      scrolled = isScrolled;
      header.classList.toggle('is-scrolled', isScrolled);
    }

    if (hero && heroCopy && heroVisual && heroShade) updateHero(y);

    // a faixa inclina com a velocidade do scroll (só com mouse: no toque fica parada e leve)
    if (marqueeSkew && marqueeVisible && finePointer && !calm) {
      var target = Math.max(-8, Math.min(8, (y - lastY) * 0.2));
      skew += (target - skew) * 0.3;
      if (Math.abs(skew) < 0.05) skew = 0;
      marqueeSkew.style.transform = skew ? 'skewX(' + skew.toFixed(2) + 'deg)' : '';
      if (skew !== 0) requestTick();
    }

    lastY = y;
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  if ('ResizeObserver' in window) {
    var sizes = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target === hero) heroH = Math.max(1, altura(entry));
        else pageH = Math.max(1, altura(entry));
      });
      lastP = -1;
      requestTick();
    });
    sizes.observe(root);
    if (hero) sizes.observe(hero);
  } else {
    measure();
    window.addEventListener('load', function () { measure(); lastP = -1; requestTick(); });
  }

  requestTick();
  window.addEventListener('scroll', requestTick, { passive: true });
  // a barra do navegador dispara resize sem mudar a largura: só innerHeight muda, lido no próximo quadro
  window.addEventListener('resize', requestTick, { passive: true });

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
    return;
  }

  /* ---------- 2. Revelação ao entrar na tela ---------- */
  var revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { revealer.observe(el); });

  /* ---------- 3. Faixa: só anima quando está visível ---------- */
  if (marquee) {
    new IntersectionObserver(function (entries) {
      marqueeVisible = entries[0].isIntersecting;
      marquee.classList.toggle('is-paused', !marqueeVisible);
    }).observe(marquee);
  }

  /* ---------- 4. Sobre: troca a pose do avatar conforme a etapa ---------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.story__step'));
  var poses = document.querySelectorAll('.story__pose');
  var dots = document.querySelectorAll('.story__dots li');
  var current = -1;

  function setStep(index) {
    if (index === current || index < 0) return;
    current = index;
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i === index); });
    // as poses anteriores saem para cima, as próximas esperam embaixo
    poses.forEach(function (img, i) {
      img.classList.toggle('is-active', i === index);
      img.classList.toggle('is-past', i < index);
    });
    dots.forEach(function (d, i) { d.classList.toggle('is-active', i === index); });
  }

  if (steps.length) {
    // a etapa ativa é a que cruza a faixa central da tela
    var stepper = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setStep(steps.indexOf(entry.target));
      });
    }, {
      // no celular o avatar fica no alto da tela: a etapa ativa é a que passa embaixo dele
      rootMargin: matchMedia('(max-width: 860px)').matches ? '-68% 0px -27% 0px' : '-45% 0px -45% 0px'
    });
    steps.forEach(function (s) { stepper.observe(s); });

    // pré-carrega as poses quando a seção se aproxima (a troca fica instantânea)
    var story = document.querySelector('.story');
    var preloader = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        poses.forEach(function (img) { img.loading = 'eager'; });
        preloader.disconnect();
      }
    }, { rootMargin: '600px 0px' });
    preloader.observe(story);
  }

  /* ---------- 5. Link ativo na navbar ---------- */
  var links = {};
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  // a primeira tela fica presa no topo (sticky) e "cruza" a faixa o tempo todo:
  // vale a última seção, na ordem da página, que está na faixa central
  var ordem = Object.keys(links);
  var naFaixa = {};
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { naFaixa[entry.target.id] = entry.isIntersecting; });
    var ativo = null;
    ordem.forEach(function (id) { if (naFaixa[id]) ativo = id; });
    if (!ativo) return;
    ordem.forEach(function (id) { links[id].classList.toggle('is-active', id === ativo); });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(links).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) spy.observe(section);
  });

  // fecha o menu mobile ao escolher um link
  var toggle = document.getElementById('menu-toggle');
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    a.addEventListener('click', function () { if (toggle) toggle.checked = false; });
  });

  /* ---------- 6. Prévia ao vivo dos projetos: só carrega quando pedida ---------- */
  document.querySelectorAll('.project__live').forEach(function (button) {
    button.addEventListener('click', function () {
      var preview = button.closest('.project__preview');
      var frame = document.createElement('iframe');
      frame.src = preview.dataset.src;
      frame.title = preview.dataset.title || 'Prévia do projeto';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      frame.setAttribute('referrerpolicy', 'no-referrer');
      preview.appendChild(frame);
      preview.classList.add('is-live');
    });
  });

  /* ---------- 7. Avatar da primeira tela segue o mouse (só desktop) ---------- */
  var avatar = document.querySelector('.hero__avatar');
  if (avatar && finePointer && !calm) {
    var px = 0;
    var py = 0;
    var queued = false;
    window.addEventListener('pointermove', function (e) {
      if (hero.classList.contains('is-gone')) return;
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!queued) {
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          avatar.style.setProperty('--mx', (px * 14).toFixed(1) + 'px');
          avatar.style.setProperty('--my', (py * 10).toFixed(1) + 'px');
        });
      }
    }, { passive: true });
  }
})();
