// Os cinco desejos do mês, que são as metas do mês. Aparecem em volta da foto, na Semana.
import { E, por, tirar, lista } from './estado.js?v=32';
let U, M, ed = null; export const ligar = (u, m) => { U = u; M = m; };
const $ = i => document.getElementById(i), N5 = [0, 1, 2, 3, 4], meta = id => { const x = id && E().mm[id]; return x && !x.del ? x : null; };
// Desejo e meta do mês são a mesma coisa: o que ela escreve em Metas já ocupa um lugar no quadro, e marcar em um marca no outro.
function quadro(m) {
  const S = N5.map(i => { const x = E().des[`${m}-${i}`]; if (!x || x.del) return null; const g = meta(x.mm); return g ? { ...x, t: g.t, ok: !!g.ok?.[m] } : { ...x, mm: '' }; });
  for (const g of lista('mm')) { if (g.rep || g.m !== m || S.some(x => x && (x.mm === g.id || x.t === g.t))) continue; const v = S.indexOf(null); if (v < 0) break; S[v] = { t: g.t, mm: g.id, ok: !!g.ok?.[m] }; }
  return S;
}
const um = (m, i) => quadro(m)[i];
const FLOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#flr"/></svg>';
export const doMes = m => N5.map(i => ({ ...um(m, i), i })).filter(x => x.t);
export const feitos = m => N5.filter(i => um(m, i)?.ok).length, quantos = m => N5.filter(i => um(m, i)).length;
const antes = m => { const d = new Date(m + '-15T12:00'); d.setMonth(d.getMonth() - 1); return d.toISOString().slice(0, 7); };
function abre(m, i) {
  const { esc } = U, x = um(m, i), n = M.nome(m, 0), L = x ? [] : N5.map(j => um(antes(m), j)).filter(y => y && !y.ok && !N5.some(j => um(m, j)?.t === y.t)); ed = { m, i, L };
  U.abre(`Desejo ${i + 1} de ${n}`, `<textarea id="dt_" maxlength="90" aria-label="O que você quer conquistar" placeholder="Publicar o primeiro vídeo">${esc(x?.t || '')}</textarea>${L.length ? `<p class="rt">Trazer de ${M.nome(antes(m), 0)}</p><div class="esc" style="margin-top:8px">${L.map((y, k) => `<button class="tj" data-d="traz" data-i="${k}">${esc(y.t)}</button>`).join('')}</div>` : ''}<p class="er" id="der" role="alert"></p><div class="li"><button class="bt" data-d="guarda">Guardar</button>${x ? `<button class="lk" data-d="ok">${x.ok ? 'Ainda não aconteceu' : 'Realizei este desejo'}</button><button class="lk" data-d="tira">Apagar</button>` : ''}</div>`);
}
function guarda(mais = {}) {
  const t = $('dt_').value.trim(); if (!t) { $('der').textContent = 'Escreva o desejo.'; return false; }
  const x = um(ed.m, ed.i), g = meta(x?.mm); if (!x) { por('mm', '', { t, a: 'pes', m: ed.m, rep: 0 }); return true; }
  if (!g) { por('des', `${ed.m}-${ed.i}`, { t, ...mais }); return true; }
  const ok = { ...g.ok }; if ('ok' in mais) mais.ok ? ok[ed.m] = 1 : delete ok[ed.m]; por('mm', x.mm, { t, ok }); return true;
}
export function toque(D) {
  const a = D.d, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'abre') abre(D.k, +D.i);
  else if (a === 'traz') { const y = ed.L[+D.i]; $('dt_').value = y.t; }
  else if (a === 'guarda') { if (guarda()) fim(); }
  else if (a === 'ok') { const x = um(ed.m, ed.i), ok = x.ok ? 0 : 1; if (!guarda({ ok })) return; U.draw(); if (ok) U.abre('Aconteceu!', `<div class="fst">${FLOR}</div><p>${U.esc(um(ed.m, ed.i).t)}</p><p class="no">${feitos(ed.m)} de ${quantos(ed.m)} em ${M.nome(ed.m, 0)}.</p><div class="li"><button class="bt" data-sai>Certo</button></div>`); else $('dlg').close(); }
  else if (a === 'tira') { const mm = um(ed.m, ed.i)?.mm; if (E().des[`${ed.m}-${ed.i}`]) tirar('des', `${ed.m}-${ed.i}`); if (meta(mm)) tirar('mm', mm); fim(); }
}
