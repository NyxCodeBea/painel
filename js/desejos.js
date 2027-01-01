// O quadro do mês: cinco desejos, cada um com uma frase e, se ela quiser, uma foto. Cada mês guarda o seu.
import { E, por, tirar, lista } from './estado.js?v=20';
import * as N from './nuvem.js?v=20';
let U, M, ed = null; export const ligar = (u, m) => { U = u; M = m; };
const $ = i => document.getElementById(i), N5 = [0, 1, 2, 3, 4], meta = id => { const x = id && E().mm[id]; return x && !x.del ? x : null; };
// Desejo e meta do mês são a mesma coisa: o que ela escreve em Metas já ocupa um lugar no quadro, e marcar em um marca no outro.
function quadro(m) {
  const S = N5.map(i => { const x = E().des[`${m}-${i}`]; if (!x || x.del) return null; const g = meta(x.mm); return g ? { ...x, ok: !!g.ok?.[m] } : { ...x, mm: '' }; });
  for (const g of lista('mm')) { if (g.rep || g.m !== m || S.some(x => x && (x.mm === g.id || x.t === g.t))) continue; const v = S.indexOf(null); if (v < 0) break; S[v] = { t: g.t, mm: g.id, f: '', ok: !!g.ok?.[m] }; }
  return S;
}
const um = (m, i) => quadro(m)[i];
const FLOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#flr"/></svg>';
export const doMes = m => N5.map(i => ({ ...um(m, i), i })).filter(x => x.t);
export const feitos = m => N5.filter(i => um(m, i)?.ok).length, quantos = m => N5.filter(i => um(m, i)).length;
const antes = m => { const d = new Date(m + '-15T12:00'); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); };
export function html(m) {
  const { esc } = U, n = M.nome(m, 0), q = quantos(m), f = feitos(m), passou = m < M.agora(); if (passou && !q) return '';
  const vazio = N5.find(i => !um(m, i)), P = N5.map(i => { const x = um(m, i); if (!x) return passou ? '' : `<button class="vdq vz_" data-d="abre" data-k="${m}" data-i="${i}" aria-label="Colocar o desejo ${i + 1}">${i === vazio ? U.MAIS : ''}<span>${i + 1}</span></button>`;
    const im = x.f && N.foto(x.f); return `<button class="vdq c${i} ${im ? 'im' : ''} ${x.ok ? 'ok' : ''}" data-d="abre" data-k="${m}" data-i="${i}">${im ? `<img src="${im}" alt="">` : ''}<span>${esc(x.t)}</span>${x.ok ? `<i class="sl" aria-label="Realizado">${FLOR}</i>` : ''}</button>`; }).join('');
  return `<section class="se qdr"><h3>${passou ? 'Os desejos' : '5 desejos'} de ${n}</h3>${q ? `<p class="no">${f ? `${f} de ${q} ${f === 1 ? 'aconteceu' : 'aconteceram'}` : passou ? 'Nenhum realizado, e tudo bem.' : q < 5 ? `Faltam ${5 - q}` : 'Toque em um quando ele acontecer'}</p>` : '<p class="no">O que você quer conquistar neste mês?</p>'}<div class="vqd">${P}</div></section>`;
}
// As fotos do quadro só baixam quando o mês aparece na tela.
const baixou = new Set(); export function fotos(m, pronto) { const F = N5.map(i => um(m, i)?.f).filter(f => f && !N.foto(f) && !baixou.has(f)); if (!F.length) return; F.forEach(f => baixou.add(f)); Promise.all(F.map(N.carregar)).then(() => { F.forEach(f => N.foto(f) || setTimeout(() => baixou.delete(f), 20000)); pronto(); }); }
function abre(m, i) {
  const { esc } = U, x = um(m, i), n = M.nome(m, 0), L = x ? [] : N5.map(j => um(antes(m), j)).filter(y => y && !y.ok && !N5.some(j => um(m, j)?.t === y.t)); ed = { m, i, f: x?.f || '', era: x?.f || '', novo: [] };
  U.abre(`Desejo ${i + 1} de ${n}`, `<textarea id="dt_" maxlength="90" aria-label="O que você quer conquistar" placeholder="Publicar o primeiro vídeo">${esc(x?.t || '')}</textarea><div id="dfo"></div>${L.length ? `<p class="rt">Trazer de ${M.nome(antes(m), 0)}</p><div class="esc" style="margin-top:8px">${L.map((y, k) => `<button class="tj" data-d="traz" data-i="${k}">${esc(y.t)}</button>`).join('')}</div>` : ''}<p class="er" id="der" role="alert"></p><div class="li"><button class="bt" data-d="guarda">Guardar</button>${x ? `<button class="lk" data-d="ok">${x.ok ? 'Ainda não aconteceu' : 'Realizei este desejo'}</button><button class="lk" data-d="tira">Apagar</button>` : ''}</div>`); ed.L = L; previa();
}
function previa(t = '') { const im = ed.f && N.foto(ed.f); $('der') && ($('der').textContent = ''); $('dfo').innerHTML = `${im ? `<img class="dpv" src="${im}" alt="">` : ''}<button class="lk" data-d="foto" ${t ? 'disabled' : ''}>${t || (im ? 'Trocar a foto' : 'Colocar uma foto')}</button>${im && !t ? '<button class="lk" data-d="sem">Tirar a foto</button>' : ''}`; }
export async function foto(file, reduzir) {
  const e = ed; if (!e || !$('dfo')) return; previa('Guardando a foto...'); const n = 'c-d' + Date.now().toString(36);
  try { await N.guardarFoto(n, await reduzir(file, 1000, .82)); e.novo.push(n); e.f = n; if (ed === e && $('dfo')) previa(); } catch { if (ed === e && $('dfo')) { previa(); $('der').textContent = 'A foto não foi guardada. Confira a internet.'; } }
}
const limpa = l => l.forEach(n => n && N.apagarFoto(n).catch(() => {}));
function guarda(mais = {}) {
  const t = $('dt_').value.trim(); if (!t) { $('der').textContent = 'Escreva o desejo.'; return false; }
  const mm = um(ed.m, ed.i)?.mm || '', g = meta(mm); por('des', `${ed.m}-${ed.i}`, { t, f: ed.f, m: ed.m, mm, ...mais });
  if (g) { const ok = { ...g.ok }; if ('ok' in mais) mais.ok ? ok[ed.m] = 1 : delete ok[ed.m]; por('mm', mm, { t, ok }); } limpa([...ed.novo, ed.era].filter(n => n !== ed.f)); return true;
}
export function toque(D) {
  const a = D.d, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'abre') abre(D.k, +D.i);
  else if (a === 'traz') { const y = ed.L[+D.i]; $('dt_').value = y.t; }
  else if (a === 'foto') $('arqd').click();
  else if (a === 'sem') { ed.f = ''; previa(); }
  else if (a === 'guarda') { if (guarda()) fim(); }
  else if (a === 'ok') { const x = um(ed.m, ed.i), ok = x.ok ? 0 : 1; if (!guarda({ ok })) return; U.draw(); if (ok) U.abre('Aconteceu!', `<div class="fst">${FLOR}</div><p>${U.esc(um(ed.m, ed.i).t)}</p><p class="no">${feitos(ed.m)} de ${quantos(ed.m)} em ${M.nome(ed.m, 0)}.</p><div class="li"><button class="bt" data-sai>Guardar no quadro</button></div>`); else $('dlg').close(); }
  else if (a === 'tira') { const mm = um(ed.m, ed.i)?.mm; limpa([...ed.novo, ed.era]); tirar('des', `${ed.m}-${ed.i}`); if (meta(mm)) tirar('mm', mm); fim(); }
}
