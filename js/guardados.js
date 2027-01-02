// Guardados: o link que ela salvou e, principalmente, o que vai fazer com ele. Um por vez aparece ao planejar a semana.
import { E, por, tirar, lista } from './estado.js?v=37';
import { key, sem } from './datas.js?v=37';
import { arte } from './icones.js?v=37';
import { desenho } from './folhinha.js?v=37';
const $ = i => document.getElementById(i), C = s => s.replace(/^./, c => c.toUpperCase());
let U, todos = false; export const ligar = u => { U = u; };
// Só endereço de site: nada que rode código.
export const limpo = s => { try { const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(s.trim()) ? s.trim() : 'https://' + s.trim()); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : ''; } catch { return ''; } };
const fonte = u => { if (!u) return ''; const h = new URL(u).hostname.replace(/^(www|m|vm|vt)\./, ''); return { 'instagram.com': 'Instagram', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube', 'tiktok.com': 'TikTok', 'pinterest.com': 'Pinterest', 'br.pinterest.com': 'Pinterest', 'pin.it': 'Pinterest' }[h] || h; };
const tarefa = x => { const t = x.tar && E().tar[x.tar]; return t && !t.del ? t : null; }, usado = x => !!(x.ok || tarefa(x)?.ok), marcado = x => !!tarefa(x) && !usado(x);
// O que ela deixou para depois vai para o fim da fila.
const abertos = () => lista('gd').filter(x => !usado(x)), fila = () => abertos().filter(x => !marcado(x)).sort((a, b) => (a.ad || 0) - (b.ad || 0) || (a.id < b.id ? -1 : 1));
const ficha = x => `<button class="gdc ${usado(x) ? 'ok' : ''}" data-h="ver" data-i="${U.esc(x.id)}">${arte(desenho({ t: x.f, a: 'pes' }))}<span>${U.esc(x.f)}</span><em>${usado(x) ? 'Já usei' : marcado(x) ? 'Na sua semana' : fonte(x.u) || 'Sem link'}</em></button>`;
export function desenha() {
  const A = abertos().reverse(), F = lista('gd').filter(usado).reverse(), n = A.length, L = todos ? [...A, ...F] : A.slice(0, 4), resto = n + F.length - L.length;
  $('gdl').innerHTML = `<header><h3>Guardados</h3><button class="mz" data-h="novo" aria-label="Guardar um link">${U.MAIS}</button></header><p class="avh">${n === 1 ? 'um para usar' : n ? n + ' para usar' : F.length ? 'tudo usado' : 'salvar para usar'}</p>${L.length ? `<div class="gds">${L.map(ficha).join('')}</div>` : `<button class="gdv" data-h="novo">${arte('sacola')}<span>Cole um link e diga o que vai fazer com ele</span></button>`}${resto > 0 || todos && n + F.length > 4 ? `<button class="lk" data-h="todos">${todos ? 'Mostrar menos' : `Ver ${resto === 1 ? 'mais 1' : 'os outros ' + resto}`}</button>` : ''}`;
}
export function form(id = '', u = '', f = '') {
  const x = id ? E().gd[id] : { u, f }, { esc } = U;
  U.abre(id ? 'Editar guardado' : 'Guardar', `<label class="cp">O link<input id="gdu" type="url" inputmode="url" autocapitalize="off" autocomplete="off" value="${esc(x.u || '')}" placeholder="Cole aqui"></label><label class="cp">O que eu vou fazer com isso<textarea id="gdt" placeholder="Testar essa receita no domingo">${esc(x.f || '')}</textarea></label><p class="er" id="gde" role="alert"></p><div class="li"><button class="bt" data-h="guarda" data-i="${esc(id)}">Guardar</button></div>`); (x.u ? $('gdt') : $('gdu')).focus();
}
// Link solto na Cabeça já abre o guardado com ele no lugar.
export const acha = t => t.match(/https?:\/\/\S+/i)?.[0] || '';
export function solto(t) { const u = acha(t), r = t.replace(u, '').trim(); form('', limpo(u), r.length <= 120 ? r : ''); }
export const abrir = (id, cl = 'bt', tx = 'Abrir o link') => { const x = E().gd[id], u = x && !x.del && limpo(x.u || ''); return u ? `<a class="${cl}" href="${U.esc(u)}" target="_blank" rel="noopener noreferrer">${tx}</a>` : ''; };
// ---------- um por vez, ao planejar a semana ----------
export function sugestao(v = '') { const x = fila()[0]; return x ? `<h3 class="ppt">Um guardado</h3><div class="gdp">${arte(desenho({ t: x.f, a: 'pes' }))}<span>${U.esc(x.f)}</span></div><div class="esc" id="pgd" data-i="${U.esc(x.id)}">${[['faz', 'Fazer'], ['dep', 'Depois'], ['tira', 'Apagar']].map(([k, t]) => `<button class="tj" data-h="sug" data-i="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>` : ''; }
export const escolheu = () => $('pgd')?.querySelector('[aria-pressed=true]')?.dataset.i || '';
export function aplica(w) {
  const k = escolheu(), id = $('pgd')?.dataset.i, x = id && E().gd[id]; if (!k || !x) return null; const antes = ['gd', id, { ...x }];
  if (k === 'faz') { const t = semana(id, w); return { t: x.f, ed: [['tar', t], antes] }; }
  k === 'dep' ? por('gd', id, { ad: Date.now() }) : tirar('gd', id); return { ed: [antes] };
}
function semana(id, w) { const t = por('tar', '', { t: C(E().gd[id].f), w, gd: id }); por('gd', id, { tar: t }); return t; }
export function toque(D, b) {
  const a = D.h, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'novo') form(); else if (a === 'edita') form(D.i);
  else if (a === 'todos') { todos = !todos; U.draw(); }
  else if (a === 'guarda') { const s = $('gdu').value.trim(), u = s && limpo(s), f = $('gdt').value.trim(); if (s && !u) { $('gde').textContent = 'Esse link não parece certo. Copie de novo e cole aqui.'; return; } if (!f) { $('gde').textContent = 'Escreva o que você vai fazer com isso.'; return; } por('gd', D.i, { u: u || '', f }); fim(); }
  else if (a === 'ver') { const x = E().gd[D.i], i = U.esc(D.i), us = usado(x), l = abrir(D.i, 'bt', 'Abrir o link'); U.abre(us ? 'Já usei' : 'Guardado', `<p class="gdf">${U.esc(x.f)}</p>${x.u ? `<p class="no">${U.esc(fonte(x.u))}</p>` : ''}<div class="li">${l}${us ? `<button class="lk" data-h="volta" data-i="${i}">Ainda quero usar</button>` : `${marcado(x) ? '' : `<button class="${l ? 'lk' : 'bt'}" data-h="semana" data-i="${i}">Fazer nesta semana</button>`}<button class="lk" data-h="feito" data-i="${i}">Já usei</button>`}<button class="lk" data-h="edita" data-i="${i}">Editar</button><button class="lk" data-tira="gd" data-i="${i}">Apagar</button></div>`); }
  else if (a === 'semana') { semana(D.i, sem()); fim(); }
  else if (a === 'feito') { const t = tarefa(E().gd[D.i]); if (t) por('tar', E().gd[D.i].tar, { ok: key() }); por('gd', D.i, { ok: key() }); fim(); }
  else if (a === 'volta') { const x = E().gd[D.i]; por('gd', D.i, { ok: '', ...(tarefa(x)?.ok ? { tar: '' } : {}) }); fim(); }
  else if (a === 'sug') b.parentElement.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === b && y.getAttribute('aria-pressed') !== 'true'));
}
