// Tela da grana.
import { E, por, tirar, lista, um } from './estado.js?v=4';
import { key, mais, sem } from './datas.js?v=4';
import { R, CAT, lerGasto, lerRecibo, valor, conta, posso, categoria } from './dinheiro.js?v=4';
import { lerImagem } from './recibo.js?v=4';
let U, novo = null, tudo = false;
export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), dm = k => +k.slice(8) + '/' + +k.slice(5, 7);
export const estado = () => conta({ renda: um('renda', 0), gas: lista('gas'), fix: lista('fix'), pot: lista('pot') });
const mes = () => key().slice(0, 7);
const campo = (id, r, v = '', p = '', x = '') => `<label class="cp">${r}<input id="${id}" value="${U.esc(v)}" placeholder="${p}" autocomplete="off" ${x}></label>`;
const din = c => c ? (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '', DEC = 'inputmode="decimal"';

// Contas fixas que vencem nos próximos 7 dias e ainda não foram pagas: entram na agenda sozinhas.
export function vencem() { const out = []; for (let i = -5; i < 7; i++) { const k = mais(i), ult = new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate(); for (const f of lista('fix')) if (Math.min(f.dia, ult) === +k.slice(8) && k >= (f.de || '') && !f.pago?.[k.slice(0, 7)]) out.push({ id: f.id, k, t: f.t, x: R(f.v), h: '', fix: 1 }); } return out; }

export function desenha() {
  const c = estado(), { esc, CIR } = U, tem = um('renda', 0) || c.ent;
  const grande = v => { const [a, b] = R(Math.abs(v)).replace(/^R\$\s*/, '').split(','); return `<p class="n1 ${v < 0 ? 'neg' : ''}"><small>R$</small>${v < 0 ? '−' : ''}${a}${b === '00' || a.length > 5 ? '' : `<small>,${b}</small>`}</p>`; };
  $('livre').innerHTML = tem ? `${grande(c.livre)}<p>${c.livre > 0 ? `Livres até o dia ${c.ult}. Dá ${R(c.dia)} por dia.` : 'O mês já passou do que entrou.'}</p><button class="lk" data-g="conta">Ver a conta</button>` : `<p>Diga quanto entra por mês, e aqui aparece quanto sobra para gastar.</p><button class="bt larga" data-g="renda">Colocar quanto entra</button>`;
  const G = lista('gas').sort((a, b) => a.d === b.d ? (a.id < b.id ? 1 : -1) : a.d < b.d ? 1 : -1), V = tudo ? G.slice(0, 200) : G.slice(0, 5);
  $('gastos').innerHTML = V.map(g => `<button class="ln" data-g="ver" data-i="${esc(g.id)}"><span>${esc(g.t)}<em>${g.d === key() ? 'Hoje' : g.d === mais(-1) ? 'Ontem' : dm(g.d)}, ${g.in ? 'entrou' : esc((CAT[g.c] || CAT.outros).toLowerCase())}</em></span><b class="${g.in ? 'mais' : ''}">${g.in ? '+ ' : ''}${R(g.v)}</b></button>`).join('') + (G.length > 5 ? `<button class="lk" data-g="tudo">${tudo ? 'Mostrar menos' : 'Ver todos'}</button>` : '') || '<p class="vz" style="padding-top:16px">Nada anotado ainda.</p>';
  const m = mes(); $('fixas').innerHTML = lista('fix').sort((a, b) => a.dia - b.dia).map(f => `<div class="ln"><button data-g="fixa" data-i="${esc(f.id)}">${esc(f.t)}<em>Todo dia ${f.dia}, ${R(f.v)}</em></button><button class="ck" data-g="pagou" data-i="${esc(f.id)}" data-m="${m}" aria-pressed="${!!f.pago?.[m]}" aria-label="Marcar ${esc(f.t)} como paga">${CIR}</button></div>`).join('') || '<p class="vz" style="padding-top:16px">Cadastre uma vez, e elas voltam todo mês.</p>';
  $('potes').innerHTML = lista('pot').map(p => { const n = p.alvo ? Math.min(100, Math.round((p.v || 0) / p.alvo * 100)) : 0; return `<button class="ln" data-g="pote" data-i="${esc(p.id)}"><svg class="pote" viewBox="0 0 40 52" aria-hidden="true"><clipPath id="c${esc(p.id)}"><path d="M8 14h24c4 3 5 7 5 11v17c0 4-3 7-7 7H10c-4 0-7-3-7-7V25c0-4 1-8 5-11z"/></clipPath><rect x="0" y="${49 - 35 * n / 100}" width="40" height="36" fill="#F1A4AC" stroke="none" clip-path="url(#c${esc(p.id)})"/><path d="M8 14h24c4 3 5 7 5 11v17c0 4-3 7-7 7H10c-4 0-7-3-7-7V25c0-4 1-8 5-11zM9 5h22v6H9z"/></svg><span>${esc(p.t)}<em>${R(p.v || 0)}${p.alvo ? ' de ' + R(p.alvo) : ''}</em></span></button>`; }).join('') || '<p class="vz" style="padding-top:16px">Um pote para cada sonho: dezembro, carro, um só seu.</p>';
}
function confirma(g, id = '') {
  novo = { ...g, id };
  U.abre(id ? 'Mudar' : g.in ? 'Entrou' : 'Entendi assim', `${campo('gv', 'Valor', din(g.v), '0,00', DEC)}${campo('gt', g.in ? 'De onde veio' : 'Com o quê', g.t)}${campo('gd', 'Dia', g.d, '', 'type="date" max="' + key() + '"')}${g.in ? '' : `<div class="esc" id="gc">${Object.entries(CAT).map(([k, t]) => `<button class="tj" data-g="cat" data-i="${k}" aria-pressed="${k === g.c}">${t}</button>`).join('')}</div>`}<p class="er" id="ge" role="alert"></p><div class="li"><button class="bt" data-g="salva">Guardar</button>${id ? `<button class="lk" data-tira="gas" data-i="${U.esc(id)}">Apagar</button>` : ''}</div>`);
}
export function anota(txt) { const g = lerGasto(txt); if (!g) return U.abre('Faltou o valor', `<p>Diga assim: "12 no café" ou "recebi 200 da Ana".</p><div class="li"><button class="bt" data-sai>Certo</button></div>`); confirma(g); }
const formFixa = (f = {}) => U.abre(f.id ? f.t : 'Conta fixa', `${campo('ft', 'Qual conta', f.t, 'Internet')}${campo('fv', 'Valor', din(f.v), '0,00', DEC)}${campo('fd', 'Dia que vence', f.dia || '', '10', 'inputmode="numeric" maxlength="2"')}<p class="er" id="ge" role="alert"></p><div class="li"><button class="bt" data-g="salvafixa" data-i="${U.esc(f.id || '')}">Guardar</button>${f.id ? `<button class="lk" data-tira="fix" data-i="${U.esc(f.id)}">Apagar</button>` : ''}</div>`);
const formPote = (p = {}) => U.abre(p.id ? 'Mudar o pote' : 'Novo pote', `${campo('pt', 'Para quê', p.t, 'Dezembro')}${campo('pa', 'Quanto quer juntar (se souber)', din(p.alvo), '0,00', DEC)}<p class="er" id="ge" role="alert"></p><div class="li"><button class="bt" data-g="salvapote" data-i="${U.esc(p.id || '')}">Guardar</button>${p.id ? `<button class="lk" data-tira="pot" data-i="${U.esc(p.id)}">Apagar</button>` : ''}</div>`);
const erro = t => { $('ge').textContent = t; };

export function toque(D, b) {
  const a = D.g, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'renda') U.abre('Quanto entra por mês?', `<p class="no">O que costuma cair na sua conta. Se varia, coloque o mês mais fraco.</p>${campo('rv', 'Valor', din(um('renda', 0)), '0,00', DEC)}<div class="li"><button class="bt" data-g="salvarenda">Guardar</button></div>`);
  else if (a === 'salvarenda') { por('um', 'renda', { x: valor($('rv').value) }); fim(); }
  else if (a === 'conta') { const c = estado(), l = (t, v) => `<div class="ln"><span>${t}</span><b>${v}</b></div>`; U.abre('A conta do mês', `<div>${l('Entra por mês', R(um('renda', 0)))}${c.ent ? l('Entrou a mais', '+ ' + R(c.ent)) : ''}${l('Contas fixas', '− ' + R(c.fixo))}${l('Gastos', '− ' + R(c.gasto))}${l('Guardado nos potes', '− ' + R(c.pote))}${l('Livre', R(c.livre))}</div><div class="li"><button class="lk" data-g="renda">Mudar o que entra</button></div>`); }
  else if (a === 'tudo') { tudo = !tudo; desenha(); }
  else if (a === 'ver') { const g = E().gas[D.i]; confirma(g, D.i); }
  else if (a === 'cat') { novo.c = D.i; $('gc').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (a === 'salva') { const v = valor($('gv').value), d = $('gd').value; if (!v) return erro('Coloque o valor.'); if (!d || d > key()) return erro('Confira o dia.'); por('gas', novo.id, { v, t: $('gt').value.trim() || 'Gasto', d, c: novo.c || '', in: novo.in || 0 }); fim(); }
  else if (a === 'nfixa') formFixa(); else if (a === 'fixa') formFixa({ ...E().fix[D.i], id: D.i });
  else if (a === 'salvafixa') { const t = $('ft').value.trim(), v = valor($('fv').value), dia = +$('fd').value; if (!t) return erro('Diga qual é a conta.'); if (!v) return erro('Coloque o valor.'); if (!(dia >= 1 && dia <= 31)) return erro('O dia vai de 1 a 31.'); por('fix', D.i, { t, v, dia, ...(D.i ? {} : { de: key() }) }); fim(); }
  else if (a === 'pagou') { const p = { ...E().fix[D.i].pago }; p[D.m] ? delete p[D.m] : p[D.m] = 1; por('fix', D.i, { pago: p }); U.draw(); }
  else if (a === 'npote') formPote(); else if (a === 'mpote') formPote({ ...E().pot[D.i], id: D.i });
  else if (a === 'salvapote') { const t = $('pt').value.trim(); if (!t) return erro('Dê um nome para o pote.'); por('pot', D.i, { t, alvo: valor($('pa').value) }); fim(); }
  else if (a === 'pote') { const p = E().pot[D.i]; U.abre(p.t, `<p class="r">${R(p.v || 0)}</p>${p.alvo ? `<p>${p.v >= p.alvo ? 'Você chegou lá.' : `Faltam ${R(p.alvo - (p.v || 0))}.`}</p>` : ''}${campo('mv', 'Quanto', '', '0,00', DEC)}<p class="er" id="ge" role="alert"></p><div class="li"><button class="bt" data-g="move" data-s="1" data-i="${U.esc(D.i)}">Guardar</button><button class="lk" data-g="move" data-s="-1" data-i="${U.esc(D.i)}">Tirar</button><button class="lk" data-g="mpote" data-i="${U.esc(D.i)}">Mudar</button></div><p class="no">O pote só anota. O dinheiro você separa no seu banco.</p>`); }
  else if (a === 'move') { const p = E().pot[D.i], v = valor($('mv').value) * +D.s, m = mes(); if (!v) return erro('Coloque o valor.'); if ((p.v || 0) + v < 0) return erro('Não tem tudo isso no pote.'); por('pot', D.i, { v: (p.v || 0) + v, mv: { ...p.mv, [m]: (p.mv?.[m] || 0) + v } }); fim(); }
  else if (a === 'posso') { if (!um('renda', 0) && !estado().ent) return toque({ g: 'renda' }); U.abre('Posso gastar?', `${campo('qv', 'Quanto custa', '', '0,00', DEC)}<p class="er" id="ge" role="alert"></p><div id="qr" aria-live="polite"></div><div class="li"><button class="bt" data-g="responde">Responder</button></div>`); $('qv').focus(); }
  else if (a === 'responde') { const v = valor($('qv').value); if (!v) return erro('Coloque o valor.'); erro(''); const [t, p] = posso(v, estado()); $('qr').innerHTML = `<p class="r">${t}</p><p>${p}</p>`; $('qv').blur(); }
  else if (a === 'recibo') $('rec').click();
}
export async function recibo(f) {
  U.abre('Lendo o comprovante', '<p id="lp" role="status">Na primeira vez demora um pouco mais.</p><p class="no">A leitura é feita no seu aparelho. A foto não é enviada nem guardada.</p>');
  try { const g = lerRecibo(await lerImagem(f, n => { if ($('lp')) $('lp').textContent = `Lendo: ${n}%`; })); if (!$('dlg').open) return; confirma(g); if (!g.v) erro('Não achei o valor. Coloque você.'); }
  catch { if ($('dlg').open) U.abre('Não consegui ler', `<p>Tente um print mais nítido, ou escreva o gasto.</p><div class="li"><button class="bt" data-sai>Certo</button></div>`); }
}
// Resumo que aparece no fechamento da semana.
export function resumoSemana() {
  const s = sem(), G = lista('gas').filter(g => !g.in && g.d >= s && g.d <= key()); if (!G.length) return '';
  const T = {}; let t = 0; for (const g of G) { T[g.c] = (T[g.c] || 0) + g.v; t += g.v; } const [c, v] = Object.entries(T).sort((a, b) => b[1] - a[1])[0];
  return `<p>Nesta semana você gastou ${R(t)}. Onde mais foi: ${(CAT[c] || CAT.outros).toLowerCase()}, com ${R(v)}.</p>`;
}
export const ehGasto = t => /(^|\s)(gastei|paguei|comprei|recebi)(\s|$)/i.test(t) && !!lerGasto(t);
