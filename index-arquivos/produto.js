/* ==========================================================================
   PEAK — página de produto (produto.html?p=slug&cor=...)
   Lê o produto do catálogo (produtos.js) e monta a tela de compra.
   Roda antes do script.js, que cuida de header, menu, carrossel e animações.
   ========================================================================== */
(function () {
  "use strict";

  var PEAK = window.PEAK;
  var params = new URLSearchParams(location.search);
  var p = PEAK.find(params.get("p"));
  var $ = function (id) { return document.getElementById(id); };

  // Link quebrado ou produto que saiu do catálogo: volta pras novidades
  if (!p) {
    location.replace("index.html#novas-chegadas");
    return;
  }

  var state = {
    cor: p.cores.indexOf(params.get("cor")) > -1 ? params.get("cor") : p.cores[0],
    tamanho: p.tamanhos.length === 1 ? p.tamanhos[0] : null,
    qtd: 1,
  };

  /* ---------- Textos e imagem ---------- */
  document.title = p.nome + " — PEAK Running Collective";
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", p.resumo);

  var cat = PEAK.catByNome(p.categoria);
  $("crumb-cat").innerHTML = cat
    ? '<a href="' + PEAK.catLink(cat) + '" class="link-line">' + PEAK.esc(p.categoria) + "</a>"
    : PEAK.esc(p.categoria);
  $("crumb-name").textContent = p.nome;
  $("pdp-cat").textContent = p.categoria;
  $("pdp-title").textContent = p.nome;
  $("pdp-price").textContent = PEAK.brl.format(p.preco);
  $("pdp-parc").textContent = "ou 3x de " + PEAK.brl.format(Math.ceil((p.preco / 3) * 100) / 100) + " sem juros";
  $("pdp-lead").textContent = p.resumo;
  var img = $("pdp-img");
  img.src = p.img;
  img.alt = p.nome;
  img.className = PEAK.imgClass(p);
  if (p.foco) img.style.objectPosition = p.foco;

  /* ---------- Zoom: ao passar o mouse, amplia o ponto sob o cursor ---------- */
  var media = img.parentElement;
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    media.classList.add("can-zoom");
    // Posição do cursor sobre a foto, em %. Usa a caixa da foto sem o zoom
    // (offsetLeft/offsetWidth ignoram o transform), então o ponto não "foge".
    var aim = function (e) {
      var m = media.getBoundingClientRect();
      var x = ((e.clientX - m.left - img.offsetLeft) / img.offsetWidth) * 100;
      var y = ((e.clientY - m.top - img.offsetTop) / img.offsetHeight) * 100;
      img.style.transformOrigin = Math.max(0, Math.min(100, x)) + "% " + Math.max(0, Math.min(100, y)) + "%";
    };
    media.addEventListener("pointerenter", function (e) { aim(e); media.classList.add("is-zoom"); });
    media.addEventListener("pointermove", aim);
    media.addEventListener("pointerleave", function () { media.classList.remove("is-zoom"); });
  }

  $("pdp-detalhes").innerHTML = p.detalhes.map(function (d) { return "<li>" + PEAK.esc(d) + "</li>"; }).join("");

  /* ---------- Cores ---------- */
  var corBox = $("pdp-cores");
  corBox.innerHTML = p.cores.map(function (c) {
    return '<button type="button" class="swatch" data-cor="' + c + '" aria-pressed="' + (c === state.cor) +
      '" aria-label="Cor ' + PEAK.COR[c].name + '" title="' + PEAK.COR[c].name + '"><i style="background:' + PEAK.COR[c].hex + '"></i></button>';
  }).join("");
  function syncCor() {
    $("pdp-cor-name").textContent = PEAK.COR[state.cor].name;
    corBox.querySelectorAll(".swatch").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cor === state.cor));
    });
    // Mantém a cor no endereço (dá pra compartilhar o link já na cor escolhida)
    params.set("cor", state.cor);
    history.replaceState(null, "", "?" + params.toString());
  }
  corBox.addEventListener("click", function (e) {
    var b = e.target.closest(".swatch");
    if (!b) return;
    state.cor = b.dataset.cor;
    syncCor();
  });
  syncCor();

  /* ---------- Tamanhos ---------- */
  var sizeField = $("pdp-size-field");
  var sizeBox = $("pdp-sizes");
  var sizeErr = $("pdp-size-error");
  sizeBox.innerHTML = p.tamanhos.map(function (t) {
    return '<button type="button" class="size" role="radio" aria-checked="' + (t === state.tamanho) + '" data-size="' + PEAK.esc(t) + '">' + PEAK.esc(t) + "</button>";
  }).join("");
  if (p.tamanhos.length === 1) $("pdp-size-guide").hidden = true;
  function syncSize() {
    $("pdp-size-name").textContent = state.tamanho || "Selecione";
    sizeBox.querySelectorAll(".size").forEach(function (b) {
      var on = b.dataset.size === state.tamanho;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on || (!state.tamanho && b === sizeBox.firstElementChild) ? 0 : -1;
    });
  }
  sizeBox.addEventListener("click", function (e) {
    var b = e.target.closest(".size");
    if (!b) return;
    state.tamanho = b.dataset.size;
    sizeField.classList.remove("is-error");
    sizeErr.textContent = "";
    syncSize();
  });
  // Setas do teclado entre os tamanhos (padrão de radio group)
  sizeBox.addEventListener("keydown", function (e) {
    var dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    var list = Array.prototype.slice.call(sizeBox.children);
    var i = list.indexOf(document.activeElement);
    var nextBtn = list[(i + dir + list.length) % list.length];
    nextBtn.focus();
    nextBtn.click();
  });
  syncSize();

  $("pdp-size-guide").addEventListener("click", function (e) {
    e.preventDefault();
    var acc = $("acc-medidas");
    acc.open = true;
    acc.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* ---------- Quantidade ---------- */
  var minus = $("qty-minus"), plus = $("qty-plus"), out = $("qty-out");
  function syncQty() {
    out.textContent = state.qtd;
    minus.disabled = state.qtd <= 1;
    plus.disabled = state.qtd >= 10;
  }
  minus.addEventListener("click", function () { state.qtd = Math.max(1, state.qtd - 1); syncQty(); });
  plus.addEventListener("click", function () { state.qtd = Math.min(10, state.qtd + 1); syncQty(); });
  syncQty();

  /* ---------- Adicionar à sacola ---------- */
  var toast = $("toast"), toastTimer = 0;
  $("pdp-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!state.tamanho) {
      sizeField.classList.remove("is-error");
      void sizeField.offsetWidth; // reinicia a animação
      sizeField.classList.add("is-error");
      sizeErr.textContent = "Escolha um tamanho pra continuar.";
      sizeBox.firstElementChild.focus();
      return;
    }
    PEAK.addToBag({ slug: p.slug, cor: state.cor, tamanho: state.tamanho, qtd: state.qtd });

    var badge = document.querySelector(".bag-count");
    if (badge) { badge.classList.remove("is-bump"); void badge.offsetWidth; badge.classList.add("is-bump"); }

    $("toast-img").innerHTML = '<img src="' + p.img + '" ' + PEAK.imgAttrs(p) + ' alt="" />';
    $("toast-name").textContent = state.qtd + "× " + p.nome;
    $("toast-meta").textContent = PEAK.COR[state.cor].name + " · Tamanho " + state.tamanho + " · " + PEAK.brl.format(p.preco * state.qtd);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, 3800);
  });

  fillRelated(p);

  /* ---------- Você também pode gostar ---------- */
  function fillRelated(atual) {
    var track = $("track");
    var lista = PEAK.PRODUTOS.filter(function (x) { return x !== atual; });
    // Mesma categoria primeiro
    if (atual) {
      lista.sort(function (a, b) {
        return (b.categoria === atual.categoria) - (a.categoria === atual.categoria);
      });
    }
    lista.forEach(function (x) {
      var li = document.createElement("li");
      li.innerHTML = PEAK.cardHTML(x);
      track.appendChild(li);
    });
  }
})();
