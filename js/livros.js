// Estante: qual livro, a nota e o que ela aprendeu.
import { E, por, lista } from './estado.js?v=28';
import { key } from './datas.js?v=28';
let U, L = null; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i);
export const EST = '<svg viewBox="0 0 24 24"><path d="M12 3l2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 17l-5.500 3 1.200-6.200L3.100 9.500l6.200-.8z"/></svg>';
const SIT = { lido: 'Já li', lendo: 'Estou lendo', quero: 'Quero ler' }, conta = l => l.st === 'lido' && !l.rom;
export const lidos = () => lista('liv').filter(conta);
export const estrelas = n => `<span class="es5" role="img" aria-label="Nota ${n} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}">${EST}</i>`).join('')}</span>`;
export function desenha() {
  const { esc } = U, T = lista('liv'), n = lidos().length;
  const li = lidos(), ALT = [96, 112, 104, 120, 100, 116, 92, 108, 120, 104];
  const prat = ALT.map((al, i) => li[i] ? `<i class="l c${i % 3}" style="height:${al}px"><span>${esc(li[i].t)}</span></i>` : `<i style="height:${al}px"></i>`).join('');
  $('nl').innerHTML = prat; $('nl').setAttribute('aria-label', `Abrir a estante: ${n} de dez lidos`); $('nl2').innerHTML = prat;
  $('lvs').innerHTML = ['lendo', 'lido', 'quero'].map(s => { const g = T.filter(l => l.st === s).reverse(); return g.length ? `<section class="se"><h3>${{ lendo: 'Lendo agora', lido: 'Lidos', quero: 'Quero ler' }[s]}</h3><div>${g.map(l => `<button class="lv" data-b="abre" data-i="${esc(l.id)}"><span class="li1" aria-hidden="true">${esc(l.t)}</span><span><b>${esc(l.t)}</b>${l.au || l.rom ? `<em>${[esc(l.au || ''), l.rom ? 'romance' : ''].filter(Boolean).join(', ')}</em>` : ''}${l.n ? estrelas(l.n) : ''}${l.ap ? `<p>${esc(l.ap)}</p>` : ''}</span></button>`).join('')}</div></section>` : ''; }).join('') || '<p class="vz">O primeiro livro aparece aqui, com a nota e o que você aprendeu.</p>';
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
  else if (a === 'salva') { const t = $('bt_').value.trim(); if (!t) { $('be').textContent = 'Escreva o nome do livro.'; return; } por('liv', L.id, { t, au: $('ba').value.trim(), ap: $('bp').value.trim(), st: L.st, n: L.n, rom: L.rom, d: L.st !== 'lido' ? '' : (L.id && E().liv[L.id]?.st === 'lido' && L.d) || key() }); $('dlg').close(); U.draw(); }
}
