/* Ruah Cafeteria — cardápio completo com preços, sacola e pedido pelo WhatsApp.
   Os preços estão no array MENU (fonte: cardápio impresso da loja). Para mudar o número do
   WhatsApp, troque WHATS (DDI + DDD + número, só dígitos). */
(() => {
const WHATS = '5518996564845';
const MENU = [
 {sec:'Combos Ruah', nota:'pão de queijo mini + 1 café espresso', itens:[
  ['combo-3','Combo 3 pães de queijo (mini)',9,'+ 1 café espresso'],
  ['combo-6','Combo 6 pães de queijo (mini)',15,'+ 1 café espresso'],
  ['combo-10','Combo 10 pães de queijo (mini)',20,'+ 1 café espresso']]},
 {sec:'Bebidas quentes', itens:[
  ['espresso','Espresso',8],
  ['espresso-chantilly','Espresso com chantilly',10,'espresso + R$ 2 de chantilly'],
  ['cappuccino-italiano','Cappuccino italiano',14],
  ['cappuccino-maquina','Cappuccino máquina',10],
  ['chocolate-quente','Chocolate quente',10],
  ['macchiato','Macchiato',9],
  ['prensa-francesa','Prensa francesa',18],
  ['hario-v60','Hario V60',18,'café coado no método'],
  ['chas','Chás',8]]},
 {sec:'Bebidas frias', itens:[
  ['mate-ninho','Mate c/ Leite Ninho',14],
  ['expresso-tonica','Expresso tônica',12],
  ['soda-italiana','Soda italiana',15],
  ['refrigerante','Refrigerante 200 ml',5],
  ['suco-laranja','Suco de laranja 300 ml',6],
  ['suco-uva','Suco de uva 200 ml',6],
  ['agua-gas','Água c/ gás',5],
  ['agua','Água',5],
  ['toddynho','“Toddynho”',5],
  ['energetico','Energético',15]]},
 {sec:'Salgados', itens:[
  ['pao-de-queijo','Pão de queijo (50 g)',8],
  ['croissant','Croissant',12],
  ['salgados','Salgados',12,'sabores do dia no balcão'],
  ['pao-na-chapa','Pão na chapa',6],
  ['queijo-quente','Queijo quente',13],
  ['misto-quente','Misto quente',13],
  ['pao-requeijao','Pão c/ requeijão gratinado',13],
  ['casadinho','Casadinho (Nutella)',19],
  ['pao-mineiro','Pão mineiro (c/ queijo fresco)',13],
  ['panini','Panini',12,'pão de queijo recheado'],
  ['torta-frango','Torta de frango',16]]},
 {sec:'Doces', itens:[
  ['brigadeiro','Brigadeiro',8],
  ['bolo-pote','Bolo de pote',18],
  ['bolo-recheado','Bolo recheado',26],
  ['bolo-cobertura','Bolo c/ cobertura',12],
  ['cookie-tradicional','Cookie tradicional',12],
  ['cookie-nutella','Cookie Nutella',15],
  ['cookie-red-velvet','Cookie red velvet',16],
  ['cookie-cacau','Cookie cacau black',15],
  ['cookie-flor-sal','Cookie flor de sal',15]]}
];
const ITEM = {};
MENU.forEach(s => s.itens.forEach(([id,n,p,obs]) => ITEM[id] = {id,n,p,obs}));
const brl = v => 'R$ ' + v.toFixed(2).replace('.', ',');
const brlCurto = v => Number.isInteger(v) ? 'R$ ' + v : brl(v);

/* ---------- sacola (fica salva neste navegador) ---------- */
let sac = {};
try { sac = JSON.parse(localStorage.getItem('ruah-sacola') || '{}') || {}; } catch (e) { sac = {}; }
Object.keys(sac).forEach(k => { if (!ITEM[k] || !(sac[k] > 0)) delete sac[k]; });
const salva = () => { try { localStorage.setItem('ruah-sacola', JSON.stringify(sac)); } catch (e) {} };
const qtdTotal = () => Object.values(sac).reduce((a, b) => a + b, 0);
const valorTotal = () => Object.entries(sac).reduce((a, [k, q]) => a + ITEM[k].p * q, 0);

/* ---------- cardápio completo ---------- */
const alvo = document.getElementById('menu-completo');
const linha = ({id,n,p,obs}) => `<li class="mi" data-id="${id}">
  <span class="mi-nome"><b>${n}</b>${obs ? `<small>${obs}</small>` : ''}</span>
  <span class="mi-pont" aria-hidden="true"></span>
  <span class="mi-preco">${brlCurto(p)}</span>
  <span class="mi-ctrl"></span></li>`;
alvo.innerHTML = `<div class="wrap">
  <div class="mc-topo"><h2>Cardápio <span class="script">completo</span></h2>
  <p>Toque no <b>+</b> pra colocar na sacola e mande o pedido direto pro WhatsApp da Ruah.</p>
  <a class="btn btn-pdf" href="cardapio-ruah.pdf" download="Cardapio Ruah Cafeteria.pdf" type="application/pdf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Baixar cardápio em PDF</a></div>
  <nav class="mc-cats" aria-label="Categorias do cardápio">${MENU.map((s,i)=>`<a href="#mc-${i}">${s.sec}</a>`).join('')}</nav>
  <div class="mc-grid">${MENU.map((s,i)=>`<section class="mc-sec${i===0?' destaque':''}" id="mc-${i}" aria-labelledby="mc-h-${i}">
    <h3 id="mc-h-${i}">${s.sec}</h3>${s.nota?`<p class="mc-nota">${s.nota}</p>`:''}
    <ul>${s.itens.map(([id,n,p,obs])=>linha({id,n,p,obs})).join('')}</ul></section>`).join('')}</div>
  <p class="mc-aviso">Preços em reais. Itens e sabores podem variar — o pedido é confirmado pela Ruah no WhatsApp.</p>
</div>`;

const ctrl = id => {
  const q = sac[id] || 0, n = ITEM[id].n;
  return q ? `<span class="passo"><button type="button" data-menos="${id}" aria-label="Tirar um ${n}">−</button><output aria-live="polite">${q}</output><button type="button" data-mais="${id}" aria-label="Mais um ${n}">+</button></span>`
           : `<button type="button" class="mi-add" data-mais="${id}" aria-label="Colocar ${n} na sacola">+</button>`;
};

/* ---------- botão flutuante + gaveta ---------- */
document.body.insertAdjacentHTML('beforeend', `
<button class="sacola-btn" id="sacola-btn" type="button" aria-controls="sacola" aria-expanded="false" hidden>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>
  <span class="sb-txt">Sacola</span><span class="sb-qtd" id="sb-qtd">0</span><span class="sb-total" id="sb-total"></span>
</button>
<div class="sacola-fundo" id="sacola-fundo" hidden></div>
<aside class="sacola" id="sacola" role="dialog" aria-modal="true" aria-labelledby="sacola-h" hidden>
  <div class="sc-cab"><h2 id="sacola-h">Sua <span class="script">sacola</span></h2><button type="button" class="sc-fecha" id="sc-fecha" aria-label="Fechar sacola">×</button></div>
  <div class="sc-corpo">
    <ul class="sc-lista" id="sc-lista"></ul>
    <p class="sc-vazia" id="sc-vazia">Sua sacola está vazia. Escolha algo gostoso no cardápio!</p>
    <form class="sc-form" id="sc-form" novalidate>
      <label>Seu nome<input name="nome" autocomplete="name" required placeholder="Como te chamamos?"></label>
      <fieldset><legend>Como vai ser?</legend>
        <label class="op"><input type="radio" name="tipo" value="Retirar no balcão" checked><span>Retirar no balcão</span></label>
        <label class="op"><input type="radio" name="tipo" value="Consumir na Ruah"><span>Comer aí na Ruah</span></label>
      </fieldset>
      <label>Observação <small>(opcional)</small><textarea name="obs" rows="2" placeholder="Ex.: sem açúcar, chego às 9h…"></textarea></label>
    </form>
  </div>
  <div class="sc-pe">
    <div class="sc-total"><span>Total</span><b id="sc-total">R$ 0,00</b></div>
    <button type="submit" form="sc-form" class="btn sc-enviar" id="sc-enviar">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>
      Enviar pedido no WhatsApp</button>
    <button type="button" class="sc-limpa" id="sc-limpa">Esvaziar sacola</button>
  </div>
</aside>
<div class="sc-toast" id="sc-toast" role="status" aria-live="polite"></div>`);

const $ = id => document.getElementById(id);
const btn = $('sacola-btn'), gav = $('sacola'), fundo = $('sacola-fundo'), lista = $('sc-lista'), form = $('sc-form');
let ultimoFoco = null, tTimer = 0;

const pinta = () => {
  alvo.querySelectorAll('.mi').forEach(li => { li.classList.toggle('na-sacola', !!sac[li.dataset.id]); li.querySelector('.mi-ctrl').innerHTML = ctrl(li.dataset.id); });
  const q = qtdTotal(), v = valorTotal();
  btn.hidden = q === 0 || !gav.hidden;
  $('sb-qtd').textContent = q; $('sb-total').textContent = brl(v);
  btn.setAttribute('aria-label', `Abrir sacola: ${q} ${q === 1 ? 'item' : 'itens'}, ${brl(v)}`);
  lista.innerHTML = Object.entries(sac).map(([k, q]) => `<li><span class="sc-nome"><b>${ITEM[k].n}</b><small>${brl(ITEM[k].p)} cada</small></span>${ctrl(k)}<span class="sc-sub">${brl(ITEM[k].p * q)}</span></li>`).join('');
  $('sc-vazia').hidden = q > 0; form.hidden = q === 0;
  $('sc-enviar').disabled = q === 0; $('sc-limpa').hidden = q === 0;
  $('sc-total').textContent = brl(v);
  document.dispatchEvent(new CustomEvent('ruah:sacola'));
};
const avisa = txt => { const t = $('sc-toast'); t.textContent = txt; t.classList.add('on'); clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove('on'), 1800); };
const muda = (id, d) => {
  if (!ITEM[id]) return;
  sac[id] = Math.max(0, Math.min(50, (sac[id] || 0) + d)); if (!sac[id]) delete sac[id];
  salva(); pinta();
  if (d > 0) { avisa(`${ITEM[id].n} na sacola ✓`); btn.classList.remove('pula'); void btn.offsetWidth; btn.classList.add('pula'); }
};

const abre = () => {
  ultimoFoco = document.activeElement;
  gav.hidden = fundo.hidden = false; btn.hidden = true;
  requestAnimationFrame(() => { gav.classList.add('on'); fundo.classList.add('on'); });
  btn.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('sacola-aberta');
  $('sc-fecha').focus();
};
const fecha = () => {
  gav.classList.remove('on'); fundo.classList.remove('on');
  btn.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('sacola-aberta');
  setTimeout(() => { gav.hidden = fundo.hidden = true; pinta(); (ultimoFoco && document.contains(ultimoFoco) ? ultimoFoco : btn).focus?.(); }, 280);
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-mais],[data-menos]'); if (!b) return;
  const mais = b.hasAttribute('data-mais'), id = mais ? b.dataset.mais : b.dataset.menos;
  const area = b.closest('.mi') ? alvo : b.closest('.sacola') ? gav : null, tinhaFoco = b === document.activeElement;
  muda(id, mais ? 1 : -1);
  if (area && tinhaFoco) { // o controle foi redesenhado: devolve o foco ao botão equivalente
    const sel = `[data-${mais ? 'mais' : 'menos'}="${id}"]`, outro = `[data-mais="${id}"]`;
    (area.querySelector(sel) || area.querySelector(outro) || (area === gav ? $('sc-fecha') : null))?.focus();
  }
});
btn.addEventListener('click', abre); fundo.addEventListener('click', fecha); $('sc-fecha').addEventListener('click', fecha);
$('sc-limpa').addEventListener('click', () => { sac = {}; salva(); pinta(); });
document.addEventListener('keydown', e => {
  if (gav.hidden) return;
  if (e.key === 'Escape') fecha();
  if (e.key === 'Tab') { // mantém o foco dentro da gaveta
    const f = [...gav.querySelectorAll('button:not([disabled]):not([hidden]),input,textarea')].filter(x => x.offsetParent);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!qtdTotal()) return;
  const nome = form.nome.value.trim();
  if (!nome) { form.nome.focus(); form.nome.setAttribute('aria-invalid', 'true'); avisa('Coloca seu nome pra gente saber de quem é o pedido 🙂'); return; }
  form.nome.removeAttribute('aria-invalid');
  const tipo = form.tipo.value, obs = form.obs.value.trim();
  const linhas = Object.entries(sac).map(([k, q]) => `• ${q}x ${ITEM[k].n} — ${brl(ITEM[k].p * q)}`);
  const msg = [`Olá, Ruah! ☕ Quero fazer um pedido:`, ``, ...linhas, ``, `*Total: ${brl(valorTotal())}*`, ``, `Nome: ${nome}`, `${tipo}`, obs ? `Obs.: ${obs}` : null].filter(x => x !== null).join('\n');
  window.open(`https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});

window.RuahSacola = { add: id => muda(id, 1), item: id => ITEM[id], qtd: id => sac[id] || 0, brl: brlCurto };
pinta();
})();
