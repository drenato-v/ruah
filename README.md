# Ruah Cafeteria — site

Landing page da Ruah Cafeteria (São José do Rio Preto, SP)
Desenvolvido pela Axion — axion-brasil.com · @axion.brazil · WhatsApp (17) 99717-0139.

## Estrutura

```
index.html          página (só HTML + dados estruturados JSON-LD)
css/estilo.css      todos os estilos
js/sacola.js        cardápio completo com preços (array MENU), sacola e pedido pelo WhatsApp
js/main.js          interações: cardápio em abas, faixa, olhos, leque, vídeo, carregamento do 3D
js/xicara3d.js      cena 3D do topo, já compilada (não editar à mão)
fonte/xicara3d.js   código-fonte da cena 3D (bule de inox servindo café na xícara da Ruah)
img/                logo, favicon, imagem de compartilhamento (og-ruah.jpg), foto de reserva do topo
img/produtos/       fotos dos produtos enviadas pela Ruah (900px)
img/espaco/         fotos do espaço tiradas do reel da inauguração
video/              reel da inauguração (sem áudio, 1,3 MB) + capa
robots.txt, sitemap.xml, llms.txt, llms-full.txt   arquivos para buscadores e IAs
Staticfile          diz ao Railway (Railpack) que o site é estático, servido pelo Caddy
fonte/package.json  comando para gerar o 3D (fica fora da raiz para o deploy não achar que é app Node)
```

Para ver no computador: `cd fonte && npm run dev` (ou o Live Server do VS Code). Abrindo o `index.html` direto pelo Finder o site funciona, mas o 3D não aparece (o navegador bloqueia módulos em `file://`) e fica a foto de reserva.

## Cena 3D do topo

Um bule de inox inclinado derrama um filete contínuo de café na xícara da Ruah, que está no pires. O café faz ondinhas e respingos onde cai, a cena gira um pouco com o mouse e pausa quando sai da tela. Sem WebGL, aparece a foto `img/hero-espresso.webp`; com "reduzir movimento" ligado, a cena fica parada.

Para mudar a cena, edite `fonte/xicara3d.js` e gere de novo:

```
cd fonte
npm install
npm run build:3d
```

## Arquivos para buscadores e IAs

- `robots.txt` — libera o site para buscadores e robôs de IA (GPTBot, ClaudeBot, PerplexityBot, Google-Extended etc.) e aponta o sitemap.
- `sitemap.xml` — lista a página e as fotos dos produtos.
- `llms.txt` — resumo da cafeteria em Markdown para assistentes de IA (padrão llmstxt.org).
- `llms-full.txt` — cardápio completo, combos com preço e perguntas frequentes.
- `index.html` — dados estruturados JSON-LD (`CafeOrCoffeeShop` + `Menu` com preços dos combos), Open Graph e URL canônica.

Todos usam a URL `https://drenato-v.github.io/ruah/`. Se o site for para um domínio próprio, troque essa URL em todos esses arquivos (busca e substitui).

## Cardápio, sacola e pedido pelo WhatsApp

- Preços e itens ficam no array `MENU` de `js/sacola.js` (fonte: cardápio impresso da loja, dez/2026). O número do WhatsApp fica em `WHATS` no mesmo arquivo.
- Cada item tem um botão **+**; a sacola (botão flutuante) guarda os itens neste navegador, pede nome, "retirar no balcão" ou "comer aí" e observação, e abre o WhatsApp com a mensagem pronta.
- Os painéis com fotos (array `CARD` em `js/main.js`) usam o campo `id` para ligar a foto ao item com preço; sem `id`, o botão leva ao cardápio completo.
- O mesmo cardápio está repetido no `<noscript>` e no JSON-LD do `index.html`, e em `llms.txt`/`llms-full.txt`: ao mudar um preço, atualize lá também.

## Cardápio em PDF

`cardapio-ruah.pdf` (2 páginas A4: cardápio com preços + combos e pedido pelo WhatsApp, com QR codes) é baixado pelos botões do site. Ele é gerado a partir do `MENU` de `js/sacola.js`, então **depois de mudar um preço, gere o PDF de novo**:

```
cd fonte
pip install playwright segno
python -m playwright install chromium
python gerar_cardapio_pdf.py
```

As fontes usadas no PDF ficam em `fonte/fontes/`.

## Ajustes pendentes com o cliente

1. Confirmar o WhatsApp (18) 99656-4845 — o DDD 18 é de Presidente Prudente, Rio Preto é 17; está como veio no cardápio.
2. Café coado, cappuccino ice e pão na chapa com queijo aparecem nas fotos mas não no cardápio impresso (ficaram sem botão de sacola).
3. Fotos do espaço (`espaco.jpg`) e do cappuccino (`cafe.jpg`) ainda são do Instagram.
