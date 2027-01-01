// Estante: qual livro, a nota e o que ela aprendeu.
import { E, por, lista } from './estado.js?v=2';
import { key } from './datas.js?v=2';
let U, L = null; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), EST = '<svg viewBox="0 0 24 24"><path d="M12 3l2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 17l-5.500 3 1.200-6.200L3.100 9.500l6.200-.8z"/></svg>';
const SIT = { lido: 'Já li', lendo: 'Estou lendo', quero: 'Quero ler' }, conta = l => l.st === 'lido' && !l.rom;
export const lidos = () => lista('liv').filter(conta);
const estrelas = n => `<span class="es5" role="img" aria-label="Nota ${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}">${EST}</i>`).join('')}</span>`;
export function desenha() {
  const { esc } = U, T = lista('liv'), D = lidos(), al = [92, 78, 100, 84, 96, 74, 88, 98, 80, 90];
  const pr = [...Array(Math.max(10, D.length))].map((_, i) => { const l = D[i]; return l ? `<button class="on" style="height:${al[i % 10]}%" data-b="abre" data-i="${esc(l.id)}" aria-label="${esc(l.t)}"><span>${esc(l.t)}</span></button>` : `<button style="height:${al[i % 10]}%" data-b="novo" aria-label="Colocar o livro ${i + 1}">${i + 1}</button>`; }).join('');
  const n = D.length, tx = n ? `${n} de 10 ${n === 1 ? 'lido' : 'lidos'}.` : 'Toque em um espaço para colocar o primeiro.';
  for (const i of ['est', 'est2']) $(i).innerHTML = pr; for (const i of ['nl', 'nl2']) $(i).textContent = tx;
  $('lvs').innerHTML = ['lendo', 'lido', 'quero'].map(s => { const g = T.filter(l => l.st === s).reverse(); return g.length ? `<section class="ca"><h3 style="margin:0 0 4px">${{ lendo: 'Lendo agora', lido: 'Lidos', quero: 'Quero ler' }[s]}</h3>${g.map(l => `<button class="lv" data-b="abre" data-i="${esc(l.id)}"><span class="s">${esc(l.t)}</span>${l.au || l.rom ? `<em>${[esc(l.au || ''), l.rom ? 'romance' : ''].filter(Boolean).join(', ')}</em>` : ''}${l.n ? estrelas(l.n) : ''}${l.ap ? `<p>${esc(l.ap)}</p>` : ''}</button>`).join('')}</section>` : ''; }).join('') || '<section class="ca"><p class="vz">Nenhum livro ainda.</p></section>';
}
function form(l, id = '') {
  L = { st: 'lido', n: 0, rom: 0, ...l, id }; const { esc } = U, b = (g, v, t, on) => `<button class="tj" data-b="${g}" data-i="${v}" aria-pressed="${on}">${t}</button>`;
  U.abre(id ? 'Seu livro' : 'Novo livro', `<label class="cp">Qual livro<input id="bt_" value="${esc(L.t || '')}" autocomplete="off"></label><label class="cp">De quem (se quiser)<input id="ba" value="${esc(L.au || '')}" autocomplete="off"></label><div class="esc" data-gr="st">${Object.entries(SIT).map(([k, t]) => b('st', k, t, L.st === k)).join('')}</div><p class="rt">Sua nota</p><div class="es5 gr" id="bn">${[1, 2, 3, 4, 5].map(i => `<button data-b="nota" data-i="${i}" class="${i <= L.n ? 'f' : ''}" aria-label="Nota ${i}">${EST}</button>`).join('')}</div><label class="cp">O que eu aprendi<textarea id="bp" placeholder="Do seu jeito">${esc(L.ap || '')}</textarea></label><div class="esc" data-gr="rom">${b('rom', 0, 'Conta para os dez', !L.rom)}${b('rom', 1, 'É romance', !!L.rom)}</div><p class="er" id="be" role="alert"></p><div class="li"><button class="bt" data-b="salva">Guardar</button>${id ? `<button class="lk" data-tira="liv" data-i="${esc(id)}">Apagar</button>` : ''}</div>`);
}
export function toque(D, b) {
  const a = D.b, marca = () => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (a === 'novo') form({}); else if (a === 'abre') form(E().liv[D.i], D.i);
  else if (a === 'st') { L.st = D.i; marca(); } else if (a === 'rom') { L.rom = +D.i; marca(); }
  else if (a === 'nota') { L.n = L.n === +D.i ? 0 : +D.i; $('bn').querySelectorAll('button').forEach((x, i) => x.classList.toggle('f', i < L.n)); }
  else if (a === 'salva') { const t = $('bt_').value.trim(); if (!t) { $('be').textContent = 'Escreva o nome do livro.'; return; } por('liv', L.id, { t, au: $('ba').value.trim(), ap: $('bp').value.trim(), st: L.st, n: L.n, rom: L.rom, d: L.d || key() }); $('dlg').close(); U.draw(); }
}
