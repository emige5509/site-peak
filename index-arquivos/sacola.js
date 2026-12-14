/* ==========================================================================
   PEAK — sacola (sacola.html)
   Lista os itens salvos no navegador (produtos.js → getBag), deixa mudar
   quantidade e remover, e calcula frete e total.
   Demonstrativa: "Finalizar compra" ainda não leva a um pagamento real.
   Roda antes do script.js, que cuida de header, menu, carrossel e animações.
   ========================================================================== */
(function () {
  "use strict";

  var PEAK = window.PEAK;
  var $ = function (id) { return document.getElementById(id); };
  var list = $("bag-list");

  function render() {
    var items = PEAK.getBag();
    var count = items.reduce(function (n, it) { return n + it.qtd; }, 0);
    $("bag-full").hidden = !items.length;
    $("bag-empty").hidden = !!items.length;
    $("bag-sub").textContent = count ? count + (count === 1 ? " item" : " itens") : "";
    if (!items.length) return;

    list.innerHTML = items.map(function (it, i) {
      var p = PEAK.find(it.slug);
      var cor = PEAK.COR[it.cor];
      return (
        '<li class="bag-item" data-i="' + i + '">' +
        '<a href="' + PEAK.link(p, it.cor) + '" class="bag-thumb" tabindex="-1" aria-hidden="true">' +
        '<img src="' + p.img + '" ' + PEAK.imgAttrs(p) + ' alt="" loading="lazy" /></a>' +
        '<div class="bag-item-info">' +
        '<a href="' + PEAK.link(p, it.cor) + '" class="bag-item-name">' + PEAK.esc(p.nome) + "</a>" +
        '<p class="bag-item-meta"><i style="background:' + cor.hex + '"></i>' + cor.name +
        " · Tamanho " + PEAK.esc(it.tamanho) + "</p>" +
        '<div class="bag-item-actions">' +
        '<div class="qty" role="group" aria-label="Quantidade de ' + PEAK.esc(p.nome) + '">' +
        '<button type="button" data-act="minus" aria-label="Diminuir quantidade"' + (it.qtd <= 1 ? " disabled" : "") + ">−</button>" +
        "<output>" + it.qtd + "</output>" +
        '<button type="button" data-act="plus" aria-label="Aumentar quantidade"' + (it.qtd >= 10 ? " disabled" : "") + ">+</button>" +
        "</div>" +
        '<button type="button" class="bag-remove" data-act="remove">Remover<span class="sr-only"> ' + PEAK.esc(p.nome) + "</span></button>" +
        "</div></div>" +
        '<p class="bag-item-price">' + PEAK.brl.format(p.preco * it.qtd) +
        (it.qtd > 1 ? "<small>" + PEAK.brl.format(p.preco) + " cada</small>" : "") + "</p>" +
        "</li>"
      );
    }).join("");

    // Resumo
    var sub = items.reduce(function (s, it) { return s + PEAK.find(it.slug).preco * it.qtd; }, 0);
    var gratis = sub >= PEAK.FRETE_GRATIS;
    var frete = gratis ? 0 : PEAK.FRETE;
    var total = sub + frete;
    $("sum-sub").textContent = PEAK.brl.format(sub);
    $("sum-ship").textContent = gratis ? "Grátis" : PEAK.brl.format(frete);
    $("sum-total").textContent = PEAK.brl.format(total);
    $("sum-parc").textContent = "ou 3x de " + PEAK.brl.format(Math.ceil((total / 3) * 100) / 100) + " sem juros";
    $("ship").classList.toggle("is-free", gratis);
    $("ship-text").innerHTML = gratis
      ? "<strong>Você ganhou frete grátis!</strong>"
      : "Faltam <strong>" + PEAK.brl.format(PEAK.FRETE_GRATIS - sub) + "</strong> pra ganhar frete grátis";
    $("ship-fill").style.width = Math.min(100, (sub / PEAK.FRETE_GRATIS) * 100) + "%";
  }

  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]");
    if (!btn) return;
    var li = btn.closest(".bag-item");
    var i = Number(li.dataset.i);
    var it = PEAK.getBag()[i];
    if (!it) return;
    var act = btn.dataset.act;
    PEAK.setQty(i, act === "remove" ? 0 : it.qtd + (act === "plus" ? 1 : -1));
    $("checkout-msg").textContent = "";
    // Mantém o foco num lugar que ainda existe depois de redesenhar
    var keep = act === "remove" ? null : act;
    render();
    if (keep) {
      var again = list.querySelector('.bag-item[data-i="' + i + '"] button[data-act="' + keep + '"]');
      if (again && !again.disabled) again.focus();
    } else {
      var first = list.querySelector(".bag-item-name") || document.querySelector("#bag-empty .btn-pill");
      if (first) first.focus();
    }
  });

  $("checkout").addEventListener("click", function () {
    $("checkout-msg").textContent = "Pagamento ainda não está conectado: esta é uma versão de demonstração da loja.";
  });

  // Outra aba mexeu na sacola? Atualiza aqui também.
  window.addEventListener("storage", render);
  render();

  // Sugestões: o que ainda não está na sacola primeiro
  var naSacola = PEAK.getBag().map(function (it) { return it.slug; });
  var track = $("track");
  PEAK.PRODUTOS.slice()
    .sort(function (a, b) { return (naSacola.indexOf(a.slug) > -1) - (naSacola.indexOf(b.slug) > -1); })
    .forEach(function (p) {
      var li = document.createElement("li");
      li.innerHTML = PEAK.cardHTML(p);
      track.appendChild(li);
    });
})();
