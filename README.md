# Landing page: template Homie com Basecoat UI

Versão em HTML + Tailwind CSS 4 + Basecoat UI do template Homie (antes em Next.js/React).
Mesmas seções, cores (tema em tons de cinza oklch), fontes (Inter + Playfair Display) e animações,
agora sem React: as animações estão em `public/assets/js/main.js`.

## Pastas
- `public/`: o site pronto. É o conteúdo **desta pasta** que vai para a HostGator (dentro de `public_html`).
- `src/input.css`: tema e estilos. Depois de mudar o HTML ou este arquivo, rode o build.

## Como editar
1. `npm install` (uma vez)
2. `npm run dev` enquanto edita (recompila o CSS sozinho), ou `npm run build` no fim.
3. Abra `public/index.html` no navegador.

## Componentes Basecoat usados
`btn` (botões), `card` (cards de imóveis e painéis), `badge` (selos e chips), `avatar` (depoimentos),
`accordion` (FAQ, com `assets/js/vendor/accordion.min.js`). Docs: https://basecoatui.com

## Pendências
- O vídeo do hero ainda vem do servidor original do template (vercel-storage). Baixe o .mp4 e coloque em
  `public/assets/video/` para não depender dele. Enquanto não carrega, aparece a imagem `hero-bg.webp`.
