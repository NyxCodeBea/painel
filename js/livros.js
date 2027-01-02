// Estante: qual livro, a nota e o que ela aprendeu.
import { E, por, lista, um } from './estado.js?v=37';
import { key } from './datas.js?v=37';
import { vaso } from './vaso.js?v=37';
let U, L = null; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i);
export const EST = '<svg viewBox="0 0 24 24"><path d="M12 3l2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 17l-5.500 3 1.200-6.200L3.100 9.500l6.200-.8z"/></svg>';
const SIT = { lido: 'Já li', lendo: 'Estou lendo', quero: 'Quero ler' }, TIPO = { con: 'Conhecimento', esp: 'Espiritual', pro: 'Da minha área', rom: 'Romance' }; export const tipo = l => l.k || (l.rom ? 'rom' : 'con');
const conta = l => l.st === 'lido' && tipo(l) !== 'rom';
export const lidos = () => lista('liv').filter(conta);
export const estrelas = n => `<span class="es5" role="img" aria-label="Nota ${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}">${EST}</i>`).join('')}</span>`;
export function desenha() {
  const { esc } = U, T = lista('liv'), n = lidos().length;
  const li = lidos(), ALT = [96, 112, 104, 120, 100, 116, 92, 108, 120, 104];
  const prat = ALT.map((al, i) => li[i] ? `<i class="l t_${tipo(li[i])}" style="height:${al}px"><span>${esc(li[i].t)}</span></i>` : `<i style="height:${al}px"></i>`).join('');
  $('nl').innerHTML = `<span class="avh">${!n ? 'dez lugares esperando' : n >= 10 ? 'estante cheia' : `${n} de dez lidos`}</span><span class="prat">${prat}</span>${vaso(Math.min(n, 10))}`; $('nl').setAttribute('aria-label', `Abrir a estante: ${n} de dez lidos`); $('nl2').innerHTML = prat;
  const pg_ = l => { const n = (l.pi || 0) + lista('pag').filter(p => p.l === l.id).reduce((s, p) => s + p.n, 0); return l.st === 'lendo' && l.pt ? `${n} de ${l.pt} páginas` : ''; };
  $('lvs').innerHTML = ['lendo', 'lido', 'quero'].map(s => { const g = T.filter(l => l.st === s).reverse(); return g.length ? `<section class="se"><h3>${{ lendo: 'Lendo agora', lido: 'Lidos', quero: 'Quero ler' }[s]}</h3><div>${g.map(l => `<button class="lv" data-b="abre" data-i="${esc(l.id)}"><span class="li1" aria-hidden="true">${esc(l.t)}</span><span><b>${esc(l.t)}</b><em>${[esc(l.au || ''), TIPO[tipo(l)].toLowerCase(), pg_(l)].filter(Boolean).join(', ')}</em>${l.n ? estrelas(l.n) : ''}${l.ap ? `<p>${esc(l.ap)}</p>` : ''}</span></button>`).join('')}</div></section>` : ''; }).join('') || '<p class="vz">O primeiro livro aparece aqui, com a nota e o que você aprendeu.</p>';
}
function form(l, id = '', tt = '') {
  L = { st: 'lido', n: 0, rom: 0, ...l, id }; L.k = tipo(L); const { esc } = U, b = (g, v, t, on) => `<button class="tj" data-b="${g}" data-i="${v}" aria-pressed="${on}">${t}</button>`;
  U.abre(tt || (id ? 'Seu livro' : 'Novo livro'), `<label class="cp">Qual livro<input id="bt_" value="${esc(L.t || '')}" autocomplete="off"></label><label class="cp">De quem (se quiser)<input id="ba" value="${esc(L.au || '')}" autocomplete="off"></label><div class="esc" data-gr="st">${Object.entries(SIT).map(([k, t]) => b('st', k, t, L.st === k)).join('')}</div><div id="blen" ${L.st === 'lendo' ? '' : 'hidden'}><div class="dd"><label class="cp">Páginas do livro<input id="bq" inputmode="numeric" maxlength="5" autocomplete="off" value="${L.pt || ''}"></label><label class="cp">Já tinha lido<input id="bj" inputmode="numeric" maxlength="5" autocomplete="off" value="${L.pi || ''}" placeholder="0"></label></div><p class="no" style="margin-top:8px">O que você leu antes conta para o livro, mas não para as páginas do mês.</p></div><div id="bnot" ${L.st === 'lido' ? '' : 'hidden'}><p class="rt">Sua nota</p><div class="es5 gr" id="bn">${[1, 2, 3, 4, 5].map(i => `<button data-b="nota" data-i="${i}" class="${i <= L.n ? 'f' : ''}" aria-label="Nota ${i}">${EST}</button>`).join('')}</div></div><label class="cp">O que eu aprendi<textarea id="bp" placeholder="Do seu jeito">${esc(L.ap || '')}</textarea></label><p class="rt">Que livro é</p><div class="esc" data-gr="k" style="margin-top:8px">${Object.entries(TIPO).map(([k, t]) => b('k', k, t, L.k === k)).join('')}</div><p class="no" style="margin-top:8px">Romance fica guardado, mas não conta para os dez.</p><p class="er" id="be" role="alert"></p><div class="li"><button class="bt" data-b="salva">Guardar</button>${id ? `<button class="lk" data-tira="liv" data-i="${esc(id)}">Apagar</button>` : ''}</div>`);
}
// Livro da área dela ou espiritual marca sozinho a meta do mês daquela área que fala de livro. "Ler 2 livros" espera os dois.
function cumpre(l) {
  if (l.st !== 'lido' || !['pro', 'esp'].includes(l.k)) return; const m = l.d.slice(0, 7), n = lidos().filter(x => tipo(x) === l.k && (x.d || '').startsWith(m)).length;
  for (const x of lista('mm')) { if (x.a !== l.k || !/\blivros?\b/i.test(x.t) || (x.rep ? m < x.m || (x.ate && m > x.ate) : x.m !== m) || x.ok?.[m]) continue; const q = +(x.t.match(/(\d+)\s+livros?/i)?.[1] || 1); if (n >= q) por('mm', x.id, { ok: { ...x.ok, [m]: 1 } }); }
}
export function toque(D, b) {
  const a = D.b, marca = () => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (a === 'novo') form({}); else if (a === 'comeca') form({ st: 'lendo', mes: 1 }, '', 'Livro do mês'); else if (a === 'termina') form({ ...E().liv[D.i], st: 'lido' }, D.i, 'Terminei!'); else if (a === 'abre') form(E().liv[D.i], D.i);
  else if (a === 'st') { L.st = D.i; marca(); $('blen').hidden = L.st !== 'lendo'; $('bnot').hidden = L.st !== 'lido'; } else if (a === 'k') { L.k = D.i; marca(); }
  else if (a === 'nota') { L.n = L.n === +D.i ? 0 : +D.i; $('bn').querySelectorAll('button').forEach((x, i) => x.classList.toggle('f', i < L.n)); }
  else if (a === 'salva') { const t = $('bt_').value.trim(); if (!t) { $('be').textContent = 'Escreva o nome do livro.'; return; } const nu = i => +$(i).value.replace(/\D/g, '') || 0, pt = nu('bq'), pi = nu('bj'); if (L.st === 'lendo' && pt && pi >= pt) { $('be').textContent = 'O que já tinha lido precisa ser menor que o total do livro.'; return; }
    const id = por('liv', L.id, { t, pt, pi, au: $('ba').value.trim(), ap: $('bp').value.trim(), st: L.st, n: L.n, k: L.k, rom: +(L.k === 'rom'), d: L.st !== 'lido' ? '' : (L.id && E().liv[L.id]?.st === 'lido' && L.d) || key() }); if (L.st === 'lendo' && (L.mes || E().liv[um('livro', '')]?.st !== 'lendo')) por('um', 'livro', { x: id }); cumpre(E().liv[id]); $('dlg').close(); U.draw(); }
}
