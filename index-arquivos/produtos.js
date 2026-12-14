/* ==========================================================================
   PEAK — catálogo de produtos (usado pela home e pela página de produto)
   Para adicionar/editar um produto, mexa só aqui.
   - slug: aparece no endereço (produto.html?p=slug)
   - img/ajuste: "contain" = foto do produto solta (fundo branco), com respiro,
                 "fill"    = foto sem fundo (transparente), recortada rente ao produto: ocupa quase todo o quadro,
                 "cover"   = foto com modelo, ocupa o quadro todo
   ========================================================================== */
(function () {
  "use strict";

  var COR = {
    deepGreen: { name: "Deep Green", hex: "#243022" },
    lime: { name: "Lime", hex: "#DDF189" },
    cream: { name: "Cream", hex: "#F7FFD5" },
    olive: { name: "Olive", hex: "#5E6833" },
    black: { name: "Asphalt", hex: "#161A15" },
    slate: { name: "Slate", hex: "#5B6788" },
    white: { name: "White", hex: "#FFFFFF" },
  };

  var IMG = "index-arquivos/img/produtos/";
  var ROUPA = ["PP", "P", "M", "G", "GG"];

  // Mais recentes primeiro
  var PRODUTOS = [
    {
      slug: "performance-tank", nome: "PEAK Performance Tank", preco: 159,
      cores: ["black"], categoria: "Frescos",
      img: IMG + "performance-tank.webp", ajuste: "contain",
      resumo: "Regata leve com recortes que acompanham o movimento do tronco. Seca rápido e deixa o corpo respirar nos treinos mais quentes.",
      detalhes: ["Poliéster reciclado com elastano", "Secagem rápida e toque gelado", "Costuras planas que não irritam a pele", "Modelagem regular"],
      tamanhos: ROUPA,
    },
    {
      slug: "running-cap", nome: "PEAK Running Cap", preco: 129,
      cores: ["black"], categoria: "Acessórios",
      img: IMG + "running-cap.webp", ajuste: "contain",
      resumo: "Boné de cinco gomos com aba curta, leve o bastante pra você esquecer que está usando. Segura o sol e o suor do primeiro ao último quilômetro.",
      detalhes: ["Nylon leve com repelência à água", "Faixa interna que absorve o suor", "Ajuste traseiro com fivela", "Aba curta e flexível"],
      tamanhos: ["Único"],
    },
    {
      slug: "running-tee", nome: "PEAK Running Tee", preco: 189,
      cores: ["slate"], categoria: "Frescos",
      img: IMG + "running-tee.webp", ajuste: "cover", foco: "50% 22%",
      resumo: "A camiseta do dia a dia do coletivo. Malha texturizada que ventila, faixa refletiva pra quem corre cedo e um caimento que não sobe no meio do treino.",
      detalhes: ["Malha texturizada com microfuros", "Faixa refletiva na lateral", "Recorte raglan nos ombros", "Modelagem regular"],
      tamanhos: ROUPA,
    },
    {
      slug: "long-sleeve", nome: "PEAK Long Sleeve", preco: 219,
      cores: ["lime"], categoria: "Quentes",
      img: IMG + "long-sleeve.webp", ajuste: "cover", foco: "50% 30%",
      resumo: "Manga longa leve pras manhãs frias e pros longões de fim de semana. Aquece sem abafar e aparece bem no escuro.",
      detalhes: ["Malha leve com proteção UV 50+", "Detalhes refletivos nos ombros", "Barra com fenda lateral", "Modelagem regular"],
      tamanhos: ROUPA,
    },
    {
      slug: "running-shorts", nome: "PEAK Running Shorts", preco: 199,
      cores: ["black"], categoria: "Frescos",
      img: IMG + "running-shorts.webp", ajuste: "fill",
      resumo: "Short com cordão, fenda lateral e bolsos onde você precisa. Tecido leve que deixa a passada livre do tiro ao regenerativo.",
      detalhes: ["Cós elástico com cordão", "Bolsos laterais", "Fenda lateral pra passada livre", "Tecido leve com elastano"],
      tamanhos: ROUPA,
    },
    {
      slug: "training-tee", nome: "PEAK Training Tee", preco: 169,
      cores: ["black"], categoria: "Frescos",
      img: "index-arquivos/img/shirt.webp", ajuste: "contain",
      resumo: "Camiseta de treino com toque macio e secagem rápida. Vai bem na pista, na academia e no café depois da corrida.",
      detalhes: ["Algodão com poliéster de secagem rápida", "Gola reforçada", "Toque macio", "Modelagem regular"],
      tamanhos: ROUPA,
    },
    {
      slug: "performance-socks", nome: "PEAK Performance Socks", preco: 69,
      cores: ["white"], categoria: "Acessórios",
      img: IMG + "performance-socks.webp", ajuste: "fill",
      resumo: "Meia de cano médio com compressão no arco e áreas ventiladas. Menos bolha, mais quilômetro.",
      detalhes: ["Compressão leve no arco do pé", "Canelado que não escorrega", "Áreas ventiladas no peito do pé", "Calcanhar e ponta reforçados"],
      tamanhos: ["34–38", "39–43"],
    },
  ];

  // Coleções (páginas colecao.html?c=slug). "nome" precisa ser igual à "categoria" dos produtos.
  var CATEGORIAS = [
    { slug: "quentes", nome: "Quentes", sub: "Pra você se manter aquecido",
      texto: "Camadas leves pras manhãs frias, pro vento na trilha e pros longões que começam antes do sol.",
      img: "index-arquivos/img/quentes.webp" },
    { slug: "acessorios", nome: "Acessórios", sub: "Itens com diferentes utilidades pra sua corrida",
      texto: "Os detalhes que fazem diferença no quilômetro 15: proteção do sol, conforto nos pés e menos coisa pra pensar.",
      img: "index-arquivos/img/acessorios.webp" },
    { slug: "frescos", nome: "Frescos", sub: "Pro seu corpo respirar melhor",
      texto: "Tecidos leves, que secam rápido e deixam o corpo respirar nos treinos mais quentes.",
      img: "index-arquivos/img/frescos.webp" },
  ];
  function catBySlug(slug) { return CATEGORIAS.filter(function (c) { return c.slug === slug; })[0]; }
  function catByNome(nome) { return CATEGORIAS.filter(function (c) { return c.nome === nome; })[0]; }

  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function link(p, cor) {
    return "produto.html?p=" + encodeURIComponent(p.slug) + (cor ? "&cor=" + encodeURIComponent(cor) : "");
  }

  // Classe e estilo da imagem conforme o tipo de foto
  function imgClass(p) {
    return p.ajuste === "cover" ? "is-cover" : p.ajuste === "fill" ? "is-fill" : "is-contain";
  }
  function imgAttrs(p) {
    return 'class="' + imgClass(p) + '"' +
      (p.foco ? ' style="object-position:' + p.foco + '"' : "");
  }

  // Card usado em "Novas chegadas" e em "Você também pode gostar"
  function cardHTML(p) {
    var swatches = p.cores
      .map(function (c, i) {
        return (
          '<button type="button" class="swatch" data-cor="' + c + '" aria-pressed="' + (i === 0) + '" aria-label="Cor ' + COR[c].name +
          '" title="' + COR[c].name + '"><i style="background:' + COR[c].hex + '"></i></button>'
        );
      })
      .join("");
    return (
      '<article class="card">' +
      '<a href="' + link(p) + '" class="card-media" draggable="false" aria-label="' + esc(p.nome) + ' — ' + brl.format(p.preco) + '">' +
      '<img src="' + p.img + '" ' + imgAttrs(p) + ' alt="' + esc(p.nome) + '" width="432" height="516" loading="lazy" decoding="async" draggable="false" />' +
      "</a>" +
      '<div class="card-info">' +
      '<a href="' + link(p) + '" class="card-row" draggable="false"><span>' + esc(p.nome) + "</span><span>" + brl.format(p.preco) + "</span></a>" +
      '<div class="swatches" role="group" aria-label="Cores disponíveis">' + swatches + "</div>" +
      "</div></article>"
    );
  }

  // Sacola (demonstrativa: fica salva só neste navegador)
  var KEY = "peak-sacola";
  function find(slug) { return PRODUTOS.filter(function (p) { return p.slug === slug; })[0]; }
  function getBag() {
    var items;
    try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
    // Ignora produtos que saíram do catálogo e corrige cores que não existem mais
    return items.filter(function (it) {
      var p = find(it.slug);
      if (!p) return false;
      if (p.cores.indexOf(it.cor) < 0) it.cor = p.cores[0];
      it.qtd = Math.max(1, Math.min(10, it.qtd | 0));
      return true;
    });
  }
  function setBag(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("peak:bag"));
  }
  function bagCount() {
    return getBag().reduce(function (n, it) { return n + it.qtd; }, 0);
  }
  function addToBag(item) {
    var items = getBag();
    var same = items.filter(function (it) {
      return it.slug === item.slug && it.cor === item.cor && it.tamanho === item.tamanho;
    })[0];
    if (same) same.qtd = Math.min(10, same.qtd + item.qtd);
    else items.push(item);
    setBag(items);
  }

  // Muda a quantidade do item na posição i (0 remove)
  function setQty(i, qtd) {
    var items = getBag();
    if (!items[i]) return;
    if (qtd <= 0) items.splice(i, 1);
    else items[i].qtd = Math.min(10, qtd);
    setBag(items);
  }

  // Frete: grátis a partir de FRETE_GRATIS, senão valor fixo
  var FRETE_GRATIS = 299, FRETE = 24.9;

  window.PEAK = {
    COR: COR, PRODUTOS: PRODUTOS, brl: brl, esc: esc, link: link, imgClass: imgClass, imgAttrs: imgAttrs, cardHTML: cardHTML,
    find: find,
    CATEGORIAS: CATEGORIAS, catBySlug: catBySlug, catByNome: catByNome,
    catLink: function (c) { return "colecao.html?c=" + c.slug; },
    getBag: getBag, bagCount: bagCount, addToBag: addToBag, setQty: setQty,
    FRETE_GRATIS: FRETE_GRATIS, FRETE: FRETE,
  };
})();
