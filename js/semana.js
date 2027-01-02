// A semana dela: o que quer resolver, dito de uma vez, e o fechamento no fim de semana.
import { E, por, tirar, lista, um } from './estado.js?v=37';
import { key, mais, sem, wd, ler, LD } from './datas.js?v=37';
import * as G from './grana.js?v=37';
import { desenho } from './folhinha.js?v=37';
import { arte } from './icones.js?v=37';
import { vaso } from './vaso.js?v=37';
import * as DS from './desejos.js?v=37';
import * as GD from './guardados.js?v=37';
let U, alvo, AR, ed = null, fechando = false, dito = '', quando = '', passos = {}; export const ligar = (u, a, ar) => { U = u; alvo = a; AR = ar; };
const $ = i => document.getElementById(i), C = s => s.replace(/^./, c => c.toUpperCase());
const fds = () => [0, 6].includes(wd(key())), prox = () => mais(7, sem()), fechou = () => um('fechou', '') === sem();
// O que não deu passa sozinho para a semana seguinte, sem cobrança.
const desta = () => { const w = sem(); return lista('tar').filter(x => x.ok ? sem(x.ok) === w : x.w <= w); }, depois = () => lista('tar').filter(x => !x.ok && x.w > sem());
const ck = (at, ok, t) => `<button class="ck" ${at} aria-pressed="${!!ok}" aria-label="Marcar ${U.esc(t)}">${U.CIR}</button>`;
// Cada coisa da semana é um bilhete com desenho. A primeira em aberto é a maior; o que já foi feito vai para o fim.
const FLOR = '<svg viewBox="0 0 24 24"><use href="#flr"/></svg>';
const bilhete = x => `<div class="tk ${x.ok ? 'ok' : ''}"><button class="tka" ${x.at}>${arte(desenho({ t: x.t, a: x.a }))}<span class="tx">${U.esc(x.t)}</span>${x.e ? `<em>${U.esc(x.e)}</em>` : ''}</button><button class="ck tkf" ${x.mk} aria-pressed="${!!x.ok}" aria-label="Marcar ${U.esc(x.t)}">${FLOR}</button></div>`;
const linha = x => `<div class="ln ${x.ok ? 'ok' : ''}"><button data-w="ver" data-i="${U.esc(x.id)}"><span class="tx">${U.esc(x.t)}</span>${x.de && desejo(x.de) ? `<em>${U.esc(desejo(x.de))}</em>` : ''}</button>${ck(`data-w="ok" data-i="${U.esc(x.id)}"`, x.ok, x.t)}</div>`;
const alvos = () => Object.keys(AR).filter(a => alvo(a));
// Ao lado do título. Se ela marcar lá embaixo, onde o vaso não aparece, ele sobe um instante para ela ver a flor nascer.
let antes = null, some = 0;
function floresce(n, t) {
  const nasceu = antes != null && n > antes; antes = n; $('vaso').hidden = $('vasot').hidden = !t; if (!t) { $('vaso').innerHTML = $('vasot').textContent = ''; return; }
  $('vaso').innerHTML = vaso(n, nasceu); $('vaso').setAttribute('aria-label', `${n} de ${t} feitas`); $('vasot').textContent = n === t ? 'tudo floresceu' : n ? `${n} de ${t} em flor` : `${t} para florescer`;
  if (!nasceu) return; const r = $('vaso').getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight - 120) return;
  $('vasof').innerHTML = vaso(n, true); $('vasof').hidden = false; clearTimeout(some); some = setTimeout(() => { $('vasof').hidden = true; $('vasof').innerHTML = ''; }, 2600);
}
function quadro(A, T, D) {
  const L = [...A.map(a => { const x = alvo(a); return { t: x.t, a, ok: x.ok, e: AR[a], at: `data-alvo="${a}"`, mk: `data-sok="${a}"` }; }), ...T.map(x => ({ t: x.t, ok: x.ok, e: x.de ? desejo(x.de) : '', at: `data-w="ver" data-i="${U.esc(x.id)}"`, mk: `data-w="ok" data-i="${U.esc(x.id)}"` }))].sort((a, b) => !!a.ok - !!b.ok), n = L.filter(x => x.ok).length;
  floresce(n, L.length); if (!L.length) return D.length ? '<button class="lk" data-w="plano">Mais alguma coisa</button>' : '';
  return `<div class="tks">${L.map(bilhete).join('')}<button class="tk tkn" data-w="plano">${U.MAIS}<span>Mais alguma coisa</span></button></div>`;
}
export function desenha() {
  const T = desta(), A = alvos(), D = depois(), bt = (t, w) => `<button class="bt pl" data-w="${w}">${t}</button>`;
  $('alvos').innerHTML = (fds() && !fechou() ? bt('Fechar a semana', 'fechar') : !T.length && !D.length ? bt('O que eu quero resolver', 'plano') : '') + quadro(A, T, D) + (D.length ? `<details class="det sq"><summary>Semana que vem: ${D.length === 1 ? '1 coisa' : D.length + ' coisas'}</summary>${D.map(linha).join('')}</details>` : '');
}
// Cada desejo do mês pede um próximo passo. Quem já tem um passo em aberto não aparece de novo.
const nomeD = x => x.mm || 'd' + x.i, desejo = de => { const [m, id] = de.split('|'); return DS.doMes(m).find(x => nomeD(x) === id)?.t || ''; };
function semPasso(w) { const m = (w > sem() ? mais(3, w) : key()).slice(0, 7), T = lista('tar').filter(x => !x.ok); return DS.doMes(m).filter(x => !x.ok && !T.some(t => t.de === `${m}|${nomeD(x)}`)).map(x => ({ t: x.t, de: `${m}|${nomeD(x)}` })); }
const semanas = (id, v) => `<div class="esc" id="${id}">${[[sem(), 'Esta semana'], [prox(), 'Semana que vem']].map(([k, t]) => `<button class="tj" data-w="qual" data-i="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
const marcada = id => $(id).querySelector('[aria-pressed=true]').dataset.i;
function plano(v = quando || (fds() ? prox() : sem())) {
  U.abre(fechando ? 'E na próxima?' : 'Sua semana', `<p>O que você quer resolver?</p><textarea id="pl" class="pla" aria-label="O que você quer resolver" placeholder="Gravar o vídeo 1, voltar ao Muay Thai, banco na terça às 10h">${U.esc(dito)}</textarea><p class="no" style="margin-top:8px">Para falar, toque no microfone do teclado. Separe com vírgula ou uma por linha. O que tiver dia vai para a agenda.</p><div id="pps"></div>${GD.sugestao()}${semanas('pls', v)}<p class="er" id="pe" role="alert"></p><div class="li"><button class="bt" data-w="guarda">Guardar</button>${fechando ? '<button class="lk" data-w="pula">Agora não</button>' : ''}</div>`); proximos(v); $('pl').focus();
}
const guardaPassos = () => document.querySelectorAll('[data-passo]').forEach(i => { passos[i.dataset.passo] = i.value.trim(); });
function proximos(w) { guardaPassos(); const D = semPasso(w); $('pps').innerHTML = D.length ? `<h3 class="ppt">O próximo passo</h3><p class="no">De cada desejo do mês. Pode ser bem pequeno. Responda só os que quiser.</p>${D.map(x => `<label class="cp">${U.esc(x.t)}<input data-passo="${U.esc(x.de)}" value="${U.esc(passos[x.de] || '')}" autocomplete="off" maxlength="90"></label>`).join('')}` : ''; }
// "quero gravar o vídeo, ligar no banco e voltar ao Muay Thai" vira uma lista.
export const separa = t => t.split(/[\n;]+|,\s+|\.\s+|\s+e\s+(?=(?:tamb[ée]m\s+)?[a-zà-ú]{2,}(?:ar|er|ir|or)(?:\s|$))/i).map(s => s.trim().replace(/^[-•*\d.)\s]*(?=\D)/, '').replace(/^((e|eu|também|depois|aí|então|quero|queria|preciso|tenho que|vou)\s+)+/i, '').replace(/[\s.,]+$/, '')).filter(s => s.length > 1).slice(0, 20).map(C);
function guarda() {
  const t = $('pl').value.trim(), w = marcada('pls'), P = [...separa(t).map(s => [s, '']), ...[...document.querySelectorAll('[data-passo]')].filter(i => i.value.trim()).map(i => [C(i.value.trim()), i.dataset.passo])]; guardaPassos(); const so = !P.length && ['dep', 'tira'].includes(GD.escolheu()); if (!P.length && !GD.escolheu()) { $('pe').textContent = 'Escreva ou fale pelo menos uma coisa.'; return; } dito = t; quando = w; ed = [];
  const g_ = GD.aplica(w); if (so) { if (fechando) encerra(); fechando = false; $('dlg').close(); return U.draw(); } if (g_) ed.push(...g_.ed);
  const id0 = Date.now().toString(36), out = P.map(([s, de], i) => { const r = ler(s), igual = y => y && !y.ok && y.t.toLowerCase() === s.toLowerCase(); if (!r.d) { if (alvos().some(a => igual(alvo(a))) || lista('tar').some(igual)) return [s, '', 1]; ed.push(['tar', por('tar', id0 + String.fromCharCode(97 + i), { t: s, w, ...(de ? { de } : {}) })]); return [s, '']; } let d = r.d; if (!r.rep && w > sem() && d < w) d = mais(7, d); ed.push(['ev', por('ev', '', { t: r.t, d, h: r.h, a: r.a, ...(r.rep ? { rep: r.rep } : {}), ...(r.mes ? { mv: 1 } : {}) })]); return [r.t, `${r.rep ? 'Toda semana' : C(LD[wd(d)]) + ', dia ' + +d.slice(8)}${r.h ? ', às ' + r.h : ''}`]; });
  if (g_?.t) out.push([C(g_.t), '']);
  const n = out.filter(x => !x[1]).length, fim = fechando; if (fim) encerra(); U.draw();
  U.abre(fim ? 'Semana pronta' : w > sem() ? 'Semana que vem' : 'Nesta semana', `<div style="margin-top:16px">${out.map(([a, b, ja]) => `<div class="ln"><span>${U.esc(a)}${b ? `<em>${b}, na agenda</em>` : ja ? '<em>Já estava na lista</em>' : ''}</span></div>`).join('')}</div>${n > 6 ? '<p class="no" style="margin-top:16px">É bastante para uma semana. Comece pelas três mais importantes.</p>' : ''}<div class="li"><button class="bt" data-w="certo">Certo</button><button class="lk" data-w="refaz">Escrever de novo</button></div>`);
}
function encerra() { por('um', 'fechou', { x: sem() }); const d = mais(6, sem()); for (const e of lista('ev')) if (/^fechar a semana$/i.test(e.t) && (e.rep?.includes(wd(key())) || e.rep?.includes(0))) por('ev', e.id, { ok: { ...e.ok, [e.rep.includes(wd(key())) ? key() : d]: 1 } }); }
function fechar() {
  fechando = true; dito = ''; passos = {}; quando = prox(); const A = alvos(), T = desta(); if (!A.length && !T.length) return plano();
  U.abre('O que deu certo?', `<p class="no">Marque o que você fez. O resto passa para a próxima, sem cobrança.</p><div style="margin-top:16px">${A.map(a => { const x = alvo(a); return `<div class="ln ${x.ok ? 'ok' : ''}"><span class="tx">${U.esc(x.t)}</span>${ck(`data-w="fa" data-i="${a}"`, x.ok, x.t)}</div>`; }).join('')}${T.map(x => `<div class="ln ${x.ok ? 'ok' : ''}"><span class="tx">${U.esc(x.t)}</span>${ck(`data-w="ft" data-i="${U.esc(x.id)}"`, x.ok, x.t)}</div>`).join('')}</div>${G.resumoSemana()}<div class="li"><button class="bt" data-w="segue">Continuar</button></div>`);
}
const vira = id => por('tar', id, { ok: E().tar[id].ok ? '' : key() });
export function toque(D, b) {
  const a = D.w, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'plano') { fechando = false; dito = ''; quando = ''; passos = {}; plano(); }
  else if (a === 'fechar') fechar();
  else if (a === 'segue') plano(prox());
  else if (a === 'qual') { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.parentElement.id === 'pls') proximos(D.i); }
  else if (a === 'guarda') guarda();
  else if (a === 'pula') { encerra(); fechando = false; fim(); }
  else if (a === 'certo') { dito = ''; ed = null; fechando = false; fim(); }
  else if (a === 'refaz') { for (const [c, i, x] of ed || []) x ? por(c, i, x) : tirar(c, i); ed = null; U.draw(); plano(quando); }
  else if (a === 'ok') { vira(D.i); U.draw(); }
  else if (a === 'fa' || a === 'ft') { a === 'fa' ? por('alvo', D.i, { ok: E().alvo[D.i].ok ? '' : sem() }) : vira(D.i); const y = $('dlg').scrollTop; U.draw(); fechar(); $('dlg').scrollTop = y; }
  else if (a === 'ver') { const x = E().tar[D.i]; U.abre('Para resolver', `<textarea id="tt" aria-label="O que resolver">${U.esc(x.t)}</textarea>${semanas('tts', x.w > sem() ? prox() : sem())}<p class="er" id="pe" role="alert"></p><div class="li"><button class="bt" data-w="muda" data-i="${U.esc(D.i)}">Guardar</button>${x.gd ? GD.abrir(x.gd, 'lk', 'Abrir o link guardado') : ''}<button class="lk" data-w="tira" data-i="${U.esc(D.i)}">Apagar</button></div>`); }
  else if (a === 'muda') { const t = $('tt').value.trim(); if (!t) { $('pe').textContent = 'Escreva o que é.'; return; } por('tar', D.i, { t, w: marcada('tts') }); fim(); }
  else if (a === 'tira') { tirar('tar', D.i); fim(); }
}
