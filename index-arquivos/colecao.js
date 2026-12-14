/* ==========================================================================
   PEAK — página de coleção (colecao.html?c=quentes | acessorios | frescos)
   Mostra os produtos cuja "categoria" (produtos.js) é a da coleção.
   Roda antes do script.js, que cuida de header, menu, linha verde e animações.
   ========================================================================== */
(function () {
  "use strict";

  var PEAK = window.PEAK;
  var $ = function (id) { return document.getElementById(id); };
  var cat = PEAK.catBySlug(new URLSearchParams(location.search).get("c"));

  // Link quebrado: volta pro "Monte seu estilo" da home
  if (!cat) {
    location.replace("index.html#monte-seu-estilo");
    return;
  }

  var itens = PEAK.PRODUTOS.filter(function (p) { return p.categoria === cat.nome; });

  /* ---------- Capa ---------- */
  document.title = cat.nome + " — PEAK Running Collective";
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", cat.nome + ": " + cat.sub + ". " + cat.texto);
  $("crumb-cat").textContent = cat.nome;
  $("cat-name").textContent = cat.nome;
  $("cat-sub").textContent = cat.sub;
  $("cat-text").textContent = cat.texto;
  // número separado pra poder "contar" na animação de entrada
  $("cat-count").innerHTML = '<span id="cat-num">' + itens.length + "</span>" + (itens.length === 1 ? " produto" : " produtos");
  $("cat-img").src = cat.img;
  $("cat-img").alt = "Coleção " + cat.nome + " — " + cat.sub;

  /* ---------- Abas entre coleções ---------- */
  $("cat-tabs").innerHTML = PEAK.CATEGORIAS.map(function (c) {
    var n = PEAK.PRODUTOS.filter(function (p) { return p.categoria === c.nome; }).length;
    return '<a href="' + PEAK.catLink(c) + '" class="cat-tab"' + (c === cat ? ' aria-current="page"' : "") + ">" +
      PEAK.esc(c.nome) + "<span>" + n + "</span></a>";
  }).join("");

  /* ---------- Produtos ---------- */
  var grid = $("cat-grid");
  itens.forEach(function (p, i) {
    var li = document.createElement("li");
    li.dataset.ordem = i; // ordem do catálogo = mais recentes primeiro
    li.dataset.preco = p.preco;
    li.innerHTML = PEAK.cardHTML(p);
    grid.appendChild(li);
  });

  // Ordenar: só reposiciona os cards (mantém o estado das animações)
  $("cat-sort").addEventListener("change", function () {
    var modo = this.value;
    Array.prototype.slice.call(grid.children)
      .sort(function (a, b) {
        if (modo === "menor") return a.dataset.preco - b.dataset.preco;
        if (modo === "maior") return b.dataset.preco - a.dataset.preco;
        return a.dataset.ordem - b.dataset.ordem;
      })
      .forEach(function (li) { grid.appendChild(li); });
  });

  /* ---------- Outras coleções ---------- */
  $("cat-more").innerHTML = PEAK.CATEGORIAS.filter(function (c) { return c !== cat; }).map(function (c) {
    return '<li><a href="' + PEAK.catLink(c) + '" class="tilt-card">' +
      '<img loading="lazy" decoding="async" src="' + c.img + '" alt="" />' +
      '<span class="sr-only">' + PEAK.esc(c.nome + " — " + c.sub) + "</span></a></li>";
  }).join("");
})();
