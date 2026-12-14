# PEAK Running Collective

Site estático da PEAK (HTML, CSS e JavaScript puro, com GSAP pras animações).

## Páginas

- `index.html`: home
- `colecao.html?c=quentes` · `?c=acessorios` · `?c=frescos`: coleções
- `produto.html?p=<produto>`: página de compra
- `sacola.html`: sacola (demonstrativa, salva só no navegador)

Os produtos e as coleções ficam em `index-arquivos/produtos.js`.

## Rodar localmente

```
npx http-server . -p 5176 -c-1
```

Depois abra http://localhost:5176.

## Publicar

É só publicar esta pasta como site estático (GitHub Pages, Netlify, Vercel...).
Antes, troque `ENDERECO-DO-SITE` no `index.html` pelo endereço real do site.
