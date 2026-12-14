"""Gera o cardápio da Ruah em PDF (cardapio-ruah.pdf, na raiz do site).

Lê os itens e preços do array MENU de js/sacola.js — o mesmo usado pela sacola do site —,
monta uma página HTML na identidade da Ruah e imprime em A4 com o Chromium.

Uso (na pasta fonte/):
    pip install playwright segno
    python -m playwright install chromium
    python gerar_cardapio_pdf.py
"""
import base64, html, re, sys
from pathlib import Path

import segno
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
FONTES = Path(__file__).resolve().parent / "fontes"
SAIDA = RAIZ / "cardapio-ruah.pdf"
SITE = "drenato-v.github.io/ruah"


def le_menu():
    js = (RAIZ / "js" / "sacola.js").read_text(encoding="utf-8")
    whats = re.search(r"const WHATS = '(\d+)'", js).group(1)
    corpo = js[js.index("const MENU = ["):js.index("const ITEM")]
    secoes = []
    for bloco in re.split(r"\n \{sec:", corpo)[1:]:
        nome = re.match(r"'([^']*)'", bloco).group(1)
        nota = re.search(r"nota:'([^']*)'", bloco)
        itens = []
        for m in re.finditer(r"\['([^']*)','([^']*)',([\d.]+)(?:,'([^']*)')?\]", bloco):
            itens.append({"id": m[1], "n": m[2], "p": float(m[3]), "obs": m[4] or ""})
        secoes.append({"sec": nome, "nota": nota.group(1) if nota else "", "itens": itens})
    return secoes, whats


def data_uri(caminho, tipo):
    return f"data:{tipo};base64," + base64.b64encode(Path(caminho).read_bytes()).decode()


def preco(v):
    return f"{int(v)}" if v == int(v) else f"{v:.2f}".replace(".", ",")


def lista(sec, nota_extra=""):
    linhas = "".join(
        f'<li><span class="n">{html.escape(i["n"])}'
        + (f'<small>{html.escape(i["obs"])}</small>' if i["obs"] else "")
        + f'</span><span class="pt"></span><span class="p"><sup>R$</sup>{preco(i["p"])}</span></li>'
        for i in sec["itens"]
    )
    return f'<section class="sec"><h2>{html.escape(sec["sec"])}</h2>{nota_extra}<ul>{linhas}</ul></section>'


def monta_html(secoes, whats):
    por_nome = {s["sec"]: s for s in secoes}
    combos = por_nome.pop("Combos Ruah", None)
    # espresso com chantilly aparece como nota do espresso, como no cardápio impresso
    quentes = por_nome.get("Bebidas quentes")
    if quentes:
        quentes["itens"] = [i for i in quentes["itens"] if i["id"] != "espresso-chantilly"]
        for i in quentes["itens"]:
            if i["id"] == "espresso":
                i["obs"] = "com chantilly + R$ 2"
    ordem = ["Bebidas quentes", "Bebidas frias", "Salgados", "Doces"]
    esq = [por_nome[n] for n in ("Bebidas quentes", "Doces") if n in por_nome]
    dir_ = [por_nome[n] for n in ("Bebidas frias", "Salgados") if n in por_nome]
    resto = [s for n, s in por_nome.items() if n not in ordem]
    dir_ += resto

    zap = f"({whats[2:4]}) {whats[4:9]}-{whats[9:]}"
    qr_zap = segno.make(f"https://wa.me/{whats}", error="m").svg_data_uri(dark="#123A2F", light=None, border=0)
    qr_site = segno.make(f"https://{SITE}/#menu-completo", error="m").svg_data_uri(dark="#123A2F", light=None, border=0)
    logo = data_uri(RAIZ / "img/logo.webp", "image/webp")
    foto = data_uri(RAIZ / "img/produtos/combo-pao-de-queijo.webp", "image/webp")
    arch = (FONTES / "Archivo[wdth,wght].ttf").as_uri()
    yell = (FONTES / "Yellowtail-Regular.ttf").as_uri()

    combos_html = ""
    if combos:
        combos_html = "".join(
            f'<li><span class="q">{re.search(r"(\d+)", c["n"]).group(1)}<small>mini</small></span>'
            f'<span class="cn">{re.search(r"(\d+)", c["n"]).group(1)} pães de queijo<small>{html.escape(c["obs"])}</small></span>'
            f'<span class="p"><sup>R$</sup>{preco(c["p"])}</span></li>'
            for c in combos["itens"]
        )

    return f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cardápio — Ruah Cafeteria</title>
<style>
@font-face{{font-family:Archivo;src:url("{arch}");font-weight:100 900;font-stretch:62% 125%}}
@font-face{{font-family:Yellowtail;src:url("{yell}")}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
:root{{--verde:#1E5646;--verde2:#123A2F;--noite:#0D241D;--creme:#F3ECDA;--creme2:#E9DFC6;--bordo:#5B1D22;--ouro:#D9A441;--ink:#2A1416}}
html,body{{margin:0;font-family:Archivo,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.pg{{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always}}
.pg:last-child{{page-break-after:auto}}
.script{{font-family:Yellowtail,cursive;font-weight:400}}

/* página 1 — cardápio */
.p1{{background:radial-gradient(120% 80% at 80% 0%,#235F4D 0%,var(--verde2) 55%,var(--noite) 100%);color:var(--creme);padding:13mm 13mm 11mm}}
.p1::before{{content:"";position:absolute;inset:0;opacity:.14;background-image:radial-gradient(rgba(243,236,218,.6) .6px,transparent .7px);background-size:3mm 3mm}}
.cab{{position:relative;display:flex;align-items:center;gap:6mm;margin-bottom:7mm}}
.cab img{{width:30mm;height:30mm}}
.cab h1{{margin:0;font-weight:850;font-stretch:115%;font-size:30pt;line-height:.95;letter-spacing:-.02em}}
.cab h1 .script{{display:block;color:var(--ouro);font-size:1.15em;letter-spacing:0;margin:.5mm 0 0 6mm;transform:rotate(-4deg);transform-origin:left}}
.cab .info{{margin-left:auto;text-align:right;font-size:9.5pt;line-height:1.45;font-weight:600;color:rgba(243,236,218,.85)}}
.cab .info b{{display:block;color:var(--ouro);font-size:11pt;font-weight:850;font-stretch:112%}}
.cols{{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 9mm}}
.sec{{margin-bottom:7.5mm}}
.sec h2{{margin:0 0 2mm;font-weight:850;font-stretch:115%;font-size:15pt;letter-spacing:.02em;text-transform:uppercase;color:var(--ouro);display:flex;align-items:center;gap:2.5mm}}
.sec h2::after{{content:"";flex:1;height:.5mm;background:rgba(217,164,65,.45);border-radius:1mm}}
.sec ul{{list-style:none;margin:0;padding:0}}
.sec li{{display:flex;align-items:baseline;gap:2mm;padding:1.65mm 0;font-size:10.8pt;font-weight:600}}
.sec li .n small{{display:block;font-size:7.8pt;font-weight:500;opacity:.65;margin-top:.2mm}}
.sec li .pt{{flex:1;border-bottom:.35mm dotted rgba(243,236,218,.35);min-width:4mm;transform:translateY(-1mm)}}
.sec li .p{{font-weight:850;font-stretch:112%;white-space:nowrap;font-size:11pt}}
.p sup{{font-size:.6em;margin-right:.6mm;font-weight:700;opacity:.8}}
.pe1{{position:absolute;left:13mm;right:13mm;bottom:10mm;display:flex;align-items:center;gap:5mm;padding:4mm 5mm;border-radius:5mm;background:var(--creme);color:var(--ink)}}
.pe1 img{{width:22mm;height:22mm}}
.pe1 .t{{flex:1;font-size:10pt;line-height:1.4;font-weight:600}}
.pe1 .t b{{display:block;font-size:14pt;font-weight:850;font-stretch:112%;color:var(--verde)}}
.pe1 .t .script{{font-size:15pt;color:var(--bordo)}}

/* página 2 — combos */
.p2{{background:var(--creme);padding:13mm}}
.p2 .topo{{display:flex;align-items:center;gap:5mm}}
.p2 .topo img{{width:20mm;height:20mm}}
.p2 h1{{margin:0;font-weight:850;font-stretch:115%;font-size:40pt;line-height:.9;letter-spacing:-.03em;color:var(--bordo)}}
.p2 h1 .script{{color:var(--verde);font-size:1.1em;margin-left:3mm;letter-spacing:0}}
.p2 .sub{{font-size:12.5pt;font-weight:600;margin:5mm 0 12mm;max-width:120mm}}
.combo-wrap{{display:grid;grid-template-columns:86mm 1fr;gap:9mm;align-items:center}}
.foto{{width:86mm;height:86mm;border-radius:50%;overflow:hidden;border:3mm solid #fff;box-shadow:0 4mm 10mm rgba(0,0,0,.18)}}
.foto img{{width:100%;height:100%;object-fit:cover}}
.tickets{{list-style:none;margin:0;padding:0;display:grid;gap:5mm}}
.tickets li{{display:flex;align-items:center;gap:4mm;background:var(--verde);color:var(--creme);border-radius:5mm;padding:4.5mm 5mm 4.5mm 4.5mm}}
.tickets li:nth-child(2){{transform:rotate(-1.2deg)}}
.tickets .q{{width:16mm;height:16mm;border-radius:4mm;background:var(--creme);color:var(--verde);display:grid;place-items:center;align-content:center;font-weight:850;font-stretch:115%;font-size:20pt;line-height:.9}}
.tickets .q small{{font-size:6.5pt;letter-spacing:.1em;text-transform:uppercase}}
.tickets .cn{{flex:1;font-weight:750;font-size:12pt;line-height:1.2;white-space:nowrap}}
.tickets .cn small{{display:block;font-weight:500;font-size:9.5pt;opacity:.75}}
.tickets .p{{font-weight:850;font-stretch:112%;font-size:22pt;color:var(--ouro)}}
.ruah{{margin-top:18mm;display:grid;grid-template-columns:1fr 1fr;gap:8mm}}
.cx{{border-radius:5mm;padding:6mm;background:#fff}}
.cx h3{{margin:0 0 2mm;font-weight:850;font-stretch:112%;font-size:13pt;color:var(--verde)}}
.cx p{{margin:0;font-size:10.5pt;line-height:1.5}}
.cx .script{{font-size:16pt;color:var(--bordo)}}
.pedir{{position:absolute;left:13mm;right:13mm;bottom:13mm;display:grid;grid-template-columns:1fr auto auto;gap:7mm;align-items:center;background:var(--noite);color:var(--creme);border-radius:6mm;padding:7mm 8mm}}
.pedir h2{{margin:0;font-weight:850;font-stretch:115%;font-size:20pt;line-height:1}}
.pedir h2 .script{{display:block;color:var(--ouro);font-size:1.15em;font-weight:400}}
.pedir p{{margin:2mm 0 0;font-size:9.5pt;line-height:1.5;color:rgba(243,236,218,.8)}}
.qr{{text-align:center;font-size:8pt;font-weight:700;line-height:1.3}}
.qr span{{display:block;background:var(--creme);border-radius:3mm;padding:2.5mm;margin-bottom:1.8mm}}
.qr img{{width:24mm;height:24mm;display:block}}
.nota{{position:absolute;left:0;right:0;bottom:5mm;text-align:center;font-size:7.5pt;opacity:.6}}
</style></head><body>

<div class="pg p1">
  <div class="cab">
    <img src="{logo}" alt="">
    <h1>Cardápio<span class="script">Ruah Cafeteria</span></h1>
    <div class="info"><b>Terça a domingo · 8h às 21h</b>Av. Arthur Nonato, 4001 · Vila Sinibaldi<br>São José do Rio Preto — SP<br>@ruahcafeteria · WhatsApp {zap}</div>
  </div>
  <div class="cols">
    <div>{"".join(lista(s) for s in esq)}</div>
    <div>{"".join(lista(s) for s in dir_)}</div>
  </div>
  <div class="pe1">
    <img src="{qr_site}" alt="">
    <div class="t"><b>Combos de pão de queijo + espresso a partir de R$ {preco(min(c["p"] for c in combos["itens"])) if combos else ""}</b>
    Veja no verso. Monte seu pedido pelo site e mande direto no WhatsApp — <span class="script">respira, toma um café.</span></div>
  </div>
</div>

<div class="pg p2">
  <div class="topo"><img src="{logo}" alt=""><h1>Combos<span class="script">Ruah</span></h1></div>
  <p class="sub">Pão de queijo mini saindo do forno + um café espresso. Escolhe o tamanho da fome:</p>
  <div class="combo-wrap">
    <div class="foto"><img src="{foto}" alt=""></div>
    <ul class="tickets">{combos_html}</ul>
  </div>
  <div class="ruah">
    <div class="cx"><h3>Por que Ruah?</h3><p><b>Ruah</b> é uma palavra hebraica que quer dizer vento, sopro, fôlego, espírito. A ideia é ser um lugar pra recuperar o fôlego entre um compromisso e outro, com um café bem feito na mão.</p></div>
    <div class="cx"><h3>Café da manhã</h3><p>Vem começar o dia na Ruah: queijo quente, pão com requeijão gratinado, panini de pão de queijo recheado e um café passado na hora.</p><p class="script">a gente te espera!</p></div>
  </div>
  <div class="pedir">
    <div><h2>Faz seu pedido<span class="script">pelo WhatsApp</span></h2>
    <p>{zap} · Retire no balcão ou coma aqui.<br>Av. Arthur Nonato, 4001, anexo da Igreja Casa Viva<br>Terça a domingo, das 8h às 21h</p></div>
    <div class="qr"><span><img src="{qr_zap}" alt=""></span>WhatsApp</div>
    <div class="qr"><span><img src="{qr_site}" alt=""></span>Cardápio no site</div>
  </div>
  <p class="nota">Preços em reais, sujeitos a alteração. Itens e sabores podem variar.</p>
</div>
</body></html>"""


def main():
    secoes, whats = le_menu()
    if not secoes or not any(s["itens"] for s in secoes):
        sys.exit("Não encontrei o MENU em js/sacola.js")
    doc = monta_html(secoes, whats)
    tmp = Path(__file__).resolve().parent / "_cardapio.html"
    tmp.write_text(doc, encoding="utf-8")
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page()
            pg.goto(tmp.as_uri())
            pg.evaluate("document.fonts.ready")
            pg.pdf(path=str(SAIDA), format="A4", print_background=True, prefer_css_page_size=True)
            b.close()
    finally:
        tmp.unlink(missing_ok=True)
    print("PDF gerado:", SAIDA)


if __name__ == "__main__":
    main()
