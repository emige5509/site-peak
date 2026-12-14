/* ==========================================================================
   PEAK — versão estática da home
   Funciona abrindo o index.html direto (dois cliques), sem servidor.
   ========================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  // Sem GSAP (ou com movimento reduzido) tudo fica visível, sem animação de entrada.
  if (!hasGsap || reduced) document.documentElement.classList.remove("motion");
  // false quando a pessoa está voltando a uma página que já viu (ver <head>):
  // nada de abertura nem de elementos surgindo, tudo aparece pronto.
  var animate = document.documentElement.classList.contains("motion");

  /* ------------------------------------------------------------------------
     Produtos (catálogo em index-arquivos/produtos.js)
     Na home: "Novas chegadas". Na página de produto: "Você também pode gostar"
     (lá o produto.js já preencheu a lista antes deste script rodar).
     ------------------------------------------------------------------------ */
  var PEAK = window.PEAK;
  var track = document.getElementById("track");
  if (track && PEAK && !track.children.length) {
    PEAK.PRODUTOS.forEach(function (p) {
      var li = document.createElement("li");
      li.innerHTML = PEAK.cardHTML(p);
      track.appendChild(li);
    });
  }

  if (track) {
    // Seleção de cor: o link do card passa a abrir o produto já na cor escolhida
    track.addEventListener("click", function (e) {
      var btn = e.target.closest(".swatch");
      if (!btn) return;
      btn.parentElement.querySelectorAll(".swatch").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var card = btn.closest(".card");
      card.querySelectorAll("a").forEach(function (a) {
        a.href = a.getAttribute("href").replace(/&cor=[^&]*/, "") + "&cor=" + btn.dataset.cor;
      });
    });
    initCarousel(track, document.getElementById("prev"), document.getElementById("next"));
  }

  /* ------------------------------------------------------------------------
     Carrossel: setas + arrastar com o mouse
     ------------------------------------------------------------------------ */
  function initCarousel(track, prev, next) {
    function syncArrows() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    }
    function go(dir) {
      var card = track.querySelector("li");
      var gap = 40 * Math.min(1, window.innerWidth / 1920);
      var step = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    track.addEventListener("scroll", syncArrows, { passive: true });
    window.addEventListener("resize", syncArrows);
    syncArrows();

    var drag = null;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      drag = { x: e.clientX, left: track.scrollLeft, moved: false };
      track.classList.add("is-dragging");
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      track.scrollLeft = drag.left - dx;
    });
    function endDrag() {
      if (!drag) return;
      track.classList.remove("is-dragging");
      var d = drag;
      setTimeout(function () { if (drag === d) drag = null; }, 0);
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointerleave", endDrag);
    track.addEventListener("click", function (e) {
      if (drag && drag.moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  }

  /* ------------------------------------------------------------------------
     Contador da sacola no header (todas as páginas)
     ------------------------------------------------------------------------ */
  var bagBtn = document.getElementById("bag-btn");
  function syncBag() {
    if (!bagBtn || !PEAK) return;
    var n = PEAK.bagCount();
    var badge = bagBtn.querySelector(".bag-count");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "bag-count";
      badge.setAttribute("aria-hidden", "true");
      bagBtn.appendChild(badge);
    }
    badge.textContent = n > 9 ? "9+" : String(n);
    badge.hidden = n === 0;
    bagBtn.setAttribute("aria-label", n ? "Sacola, " + n + (n === 1 ? " item" : " itens") : "Sacola");
  }
  document.addEventListener("peak:bag", syncBag);
  window.addEventListener("storage", syncBag);
  syncBag();

  /* ------------------------------------------------------------------------
     Header: transparente sobre a hero, sólido ao rolar (sempre fixo).
     Em páginas sem hero (data-solid) fica sempre sólido.
     ------------------------------------------------------------------------ */
  var header = document.getElementById("header");
  var alwaysSolid = header.hasAttribute("data-solid");
  function onScroll() { header.classList.toggle("is-solid", alwaysSolid || window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menu mobile
  var menu = document.getElementById("mobile-menu");
  var openBtn = document.getElementById("menu-open");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  openBtn.addEventListener("click", function () { setMenu(true); });
  document.getElementById("menu-close").addEventListener("click", function () { setMenu(false); });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ------------------------------------------------------------------------
     Linhas verdes ondulando (mesma lógica do componente WaveLine do site)
     ------------------------------------------------------------------------ */
  function parsePoints(d) {
    var nums = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
    var pts = [];
    for (var i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
    return pts;
  }
  function buildPath(pts) {
    var out = "M" + pts[0][0].toFixed(2) + " " + pts[0][1].toFixed(2) + "C";
    for (var i = 1; i < pts.length; i++) out += pts[i][0].toFixed(2) + " " + pts[i][1].toFixed(2) + " ";
    return out;
  }
  var narrow = window.matchMedia("(max-width: 1023px)");

  document.querySelectorAll("[data-wave]").forEach(function (svg) {
    if (reduced) return;
    var path = svg.querySelector("path");
    var base = parsePoints(path.getAttribute("d"));
    var amplitude = Number(svg.dataset.amplitude || 18);
    var k = (Math.PI * 2) / Number(svg.dataset.wavelength || 900);
    var w = (Math.PI * 2) / Number(svg.dataset.period || 11);
    var raf = 0, start = performance.now(), last = start, phase = 0, drawn = !animate; // ao voltar, a linha já aparece desenhada

    if (!drawn) {
      var length = path.getTotalLength();
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
    }

    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // Telas menores: onda mais lenta e mais baixa
      phase += dt * (narrow.matches ? 0.5 : 1);
      var a = amplitude * (narrow.matches ? 0.8 : 1);
      var ease = Math.min(1, (now - start) / 2500);
      var t = phase;
      var pts = base.map(function (p) {
        var x = p[0], y = p[1];
        var dy = Math.sin(k * x - w * t) * a + Math.sin(k * 1.9 * x + w * 0.63 * t + 1.3) * a * 0.45;
        var dx = Math.cos(k * 0.7 * x - w * 0.5 * t) * a * 0.35;
        return [x + dx * ease, y + dy * ease];
      });
      path.setAttribute("d", buildPath(pts));
      raf = requestAnimationFrame(frame);
    }

    // A linha "chega" desenhando da esquerda pra direita
    function draw() {
      drawn = true;
      start = performance.now(); // a ondulação também começa do zero junto com o desenho
      path.style.transition = "stroke-dashoffset 2.8s cubic-bezier(0.65, 0, 0.35, 1)";
      requestAnimationFrame(function () { path.style.strokeDashoffset = "0"; });
      setTimeout(function () {
        path.style.transition = "";
        path.style.strokeDasharray = "";
        path.style.strokeDashoffset = "";
      }, 2900);
    }
    // A linha da hero espera a abertura terminar (senão desenharia escondida atrás dela)
    var ready = !svg.classList.contains("hero-wave");
    var visible = false;
    if (!ready) {
      document.addEventListener("peak:hero", function () {
        ready = true;
        if (visible && !drawn) draw();
      }, { once: true });
    }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) {
        if (!drawn && ready) draw();
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { rootMargin: "120px" }).observe(svg);
  });

  /* ------------------------------------------------------------------------
     Newsletter do rodapé (demonstrativa: valida o e-mail, nada é enviado)
     ------------------------------------------------------------------------ */
  var newsForm = document.getElementById("news-form");
  if (newsForm) {
    var newsInput = document.getElementById("news-email");
    var newsMsg = document.getElementById("news-msg");
    newsForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsInput.value.trim());
      newsMsg.classList.toggle("is-error", !ok);
      newsMsg.textContent = ok
        ? "Pronto! Você está na lista do movimento."
        : "Digite um e-mail válido, tipo nome@exemplo.com.";
      newsInput.setAttribute("aria-invalid", String(!ok));
      if (ok) newsForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Animações de entrada e de scroll (GSAP + ScrollTrigger)
     ------------------------------------------------------------------------ */
  if (!hasGsap || reduced) return;
  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  var EASE = "expo.out";
  var START = "top 88%";

  var hasHero = !!document.getElementById("hero");
  window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });

  // Parallax da hero ao rolar (sempre, não é animação de entrada)
  if (hasHero) {
    gsap.to(".hero-media-wrap", {
      yPercent: 16, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".hero-content", {
      yPercent: -10, opacity: 0.25, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "40% top", end: "bottom top", scrub: true },
    });
  }

  // Parallax da capa das coleções (também sempre)
  var catHero = document.querySelector(".cat-hero");
  if (catHero) {
    gsap.to(".cat-cover img", {
      yPercent: 8, ease: "none",
      scrollTrigger: { trigger: catHero, start: "top top", end: "bottom top", scrub: true },
    });
    gsap.to(".cat-hero-text", {
      yPercent: -12, opacity: 0.3, ease: "none",
      scrollTrigger: { trigger: catHero, start: "30% top", end: "bottom top", scrub: true },
    });
  }

  if (!animate) return;

  // Hero (começa pausada: quem dá o play é a abertura)
  var tl = gsap.timeline({ paused: true, defaults: { ease: EASE } });
  if (hasHero) tl.fromTo(".hero-media", { scale: 1.14 }, { scale: 1, duration: 2.4 }, 0)
    .fromTo(".hero-eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1 }, 0.3)
    .to(".hero-title .line-inner", { y: 0, yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.4)
    .fromTo(".hero-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.85)
    // Linha verde começa a se desenhar junto com o título
    .add(function () { document.dispatchEvent(new CustomEvent("peak:hero")); }, 0.35);
  // Abertura: as quatro partes do símbolo se montam e a tela sobe revelando a hero
  var intro = document.getElementById("intro");
  if (intro) {
    var root = document.documentElement;
    root.classList.add("is-intro");
    // Trava a rolagem sem esconder a barra (esconder fazia a página pular 15px no fim)
    var stopScroll = function (e) { e.preventDefault(); };
    var stopKeys = function (e) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].indexOf(e.key) > -1) e.preventDefault();
    };
    window.addEventListener("wheel", stopScroll, { passive: false });
    window.addEventListener("touchmove", stopScroll, { passive: false });
    window.addEventListener("keydown", stopKeys);
    window.scrollTo(0, 0);
    var unlock = function () {
      window.removeEventListener("wheel", stopScroll);
      window.removeEventListener("touchmove", stopScroll);
      window.removeEventListener("keydown", stopKeys);
    };
    var C = "72 37"; // ponto onde as duas lâminas se encontram
    var it = gsap.timeline({
      delay: 0.15,
      onComplete: function () { intro.remove(); root.classList.remove("is-intro"); },
    });
    it.fromTo(".intro-p1", { opacity: 0, x: -34, scaleX: 0.55, transformOrigin: "0% 100%" },
        { opacity: 1, x: 0, scaleX: 1, duration: 0.9, ease: "expo.out" }, 0)
      .fromTo(".intro-p2", { opacity: 0, x: -26, y: -22, rotation: -40, svgOrigin: C },
        { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.9, ease: "expo.out" }, 0.25)
      .fromTo(".intro-p3", { opacity: 0, x: 26, y: 22, rotation: -40, svgOrigin: C },
        { opacity: 1, x: 0, y: 0, rotation: 0, duration: 0.9, ease: "expo.out" }, 0.25)
      .fromTo(".intro-p4", { opacity: 0, scale: 0, transformOrigin: "50% 50%" },
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0.6)
      .to(".intro-symbol", { scale: 0.86, y: -24, opacity: 0, duration: 0.6, ease: "power3.in" }, 1.55)
      .to(intro, { yPercent: -100, duration: 1, ease: "expo.inOut", force3D: true }, 1.75)
      .add(unlock, 2.2)
      .add(function () { tl.play(0); }, 2.05);
  } else {
    tl.play(0);
  }

  gsap.utils.toArray("[data-reveal]").forEach(function (el) {
    gsap.to(el, {
      opacity: 1, y: 0, ease: EASE,
      duration: Number(el.dataset.duration || 1.1),
      delay: Number(el.dataset.delay || 0),
      scrollTrigger: { trigger: el, start: el.dataset.start || START, once: true },
    });
  });
  gsap.utils.toArray("[data-reveal-stagger]").forEach(function (el) {
    gsap.to(el.children, {
      opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.09,
      scrollTrigger: { trigger: el, start: START, once: true },
    });
  });
  gsap.utils.toArray("[data-split]").forEach(function (el) {
    gsap.to(el.querySelectorAll(".line-inner"), {
      y: 0, duration: 1.25, ease: EASE, stagger: 0.1,
      scrollTrigger: { trigger: el, start: START, once: true },
    });
  });
  gsap.utils.toArray("[data-clip]").forEach(function (el) {
    var media = el.querySelector("img");
    var t = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } });
    t.to(el, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" });
    if (media) t.from(media, { scale: 1.22, duration: 1.8, ease: EASE }, 0);
  });

  /* ---------- Página de coleção ---------- */
  if (catHero) {
    // Capa: mesma coreografia da hero da home (tudo em sequência, uma vez)
    var ct = gsap.timeline({ delay: 0.1, defaults: { ease: EASE } });
    ct.fromTo(".cat-cover", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" }, 0)
      .fromTo(".cat-cover img", { scale: 1.22 }, { scale: 1, duration: 1.8 }, 0)
      .fromTo(".cat-hero .crumbs li", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06 }, 0.15)
      .fromTo(".cat-eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1 }, 0.3)
      .to(".cat-title .line-inner", { y: 0, yPercent: 0, duration: 1.3 }, 0.4)
      .fromTo(".cat-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.8);
    // "Coleção PEAK · 4 produtos": o número conta de 0 até o total
    var num = document.getElementById("cat-num");
    if (num) {
      var alvo = Number(num.textContent), conta = { n: 0 };
      num.textContent = "0";
      ct.to(conta, {
        n: alvo, duration: 1.2, ease: "power2.out",
        onUpdate: function () { num.textContent = Math.round(conta.n); },
      }, 0.45);
    }


    // Barra: os botões das coleções entram um a um, depois o "Ordenar por"
    var bt = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: ".cat-bar", start: START, once: true } });
    bt.fromTo(".cat-tab", { opacity: 0, y: 18, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, stagger: 0.08 }, 0)
      .fromTo(".cat-tools", { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.9 }, 0.2);

    // Cards: além de subir (data-reveal-stagger), a foto "assenta" com um leve zoom out
    gsap.utils.toArray("#cat-grid .card-media img").forEach(function (im, i) {
      gsap.fromTo(im, { scale: 1.18, transition: "none" }, {
        scale: 1, duration: 1.6, ease: EASE, delay: i * 0.09, clearProps: "transform,transition",
        scrollTrigger: { trigger: "#cat-grid", start: START, once: true },
      });
    });
  }

  // Legenda vertical "PEAK RUNNING DAY · 12/2026": as letras surgem uma a uma,
  // no sentido da leitura, depois que a foto grande se abre
  var caption = document.querySelector(".photo-caption");
  if (caption) {
    var chars = [];
    caption.querySelectorAll(":scope > span").forEach(function (span) {
      var txt = span.textContent;
      span.textContent = "";
      txt.split("").forEach(function (c) {
        var s = document.createElement("span");
        s.className = "ch";
        s.textContent = c === " " ? " " : c;
        span.appendChild(s);
        chars.push(s);
      });
    });
    gsap.fromTo(chars,
      { opacity: 0, y: -18 },
      {
        opacity: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.045, delay: 0.5,
        scrollTrigger: { trigger: caption, start: "top 85%", once: true },
      });
  }

})();
