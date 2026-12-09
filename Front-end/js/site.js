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

  var header = document.querySelector('.header');
  var progress = document.querySelector('.progress');
  var hero = document.querySelector('.hero');
  var marquee = document.querySelector('.marquee');

  /* ---------- 1. Laço de scroll (um rAF por quadro, no máximo) ---------- */
  var lastY = window.scrollY;
  var skew = 0;
  var marqueeVisible = false;
  var ticking = false;
  var docH = 0;
  var viewH = 0;

  function measure() {
    viewH = window.innerHeight;
    docH = Math.max(1, root.scrollHeight - viewH);
  }

  function update() {
    ticking = false;
    var y = window.scrollY;

    // barra de progresso de leitura
    progress.style.transform = 'scaleX(' + Math.min(1, y / docH).toFixed(4) + ')';

    // fundo da navbar só depois de sair do topo
    header.classList.toggle('is-scrolled', y > 24);

    // saída da primeira tela: --p vai de 0 a 1 enquanto a capa sobe
    if (hero) {
      var p = Math.min(1, Math.max(0, y / (viewH * 0.95)));
      hero.style.setProperty('--p', p.toFixed(3));
      hero.classList.toggle('is-gone', p >= 1);
    }

    // a faixa inclina com a velocidade do scroll e volta ao normal
    if (marquee && marqueeVisible && !calm) {
      var target = Math.max(-10, Math.min(10, (y - lastY) * 0.25));
      skew += (target - skew) * 0.3;
      if (Math.abs(skew) < 0.05) skew = 0;
      marquee.style.setProperty('--skew', skew.toFixed(2) + 'deg');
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

  measure();
  update();
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () { measure(); requestTick(); }, { passive: true });
  window.addEventListener('load', function () { measure(); requestTick(); });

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
  }, { rootMargin: '0px 0px -12% 0px' });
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

  function setStep(index) {
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i === index); });
    poses.forEach(function (img, i) { img.classList.toggle('is-active', i === index); });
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
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      Object.keys(links).forEach(function (id) {
        links[id].classList.toggle('is-active', id === entry.target.id);
      });
    });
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
