// O livro do mês: o que ela está lendo agora, quantas páginas tem, quantas já tinha lido antes e quantas leu em cada dia.
import { E, por, lista, um } from './estado.js?v=37';
import { key, mais, wd, SD } from './datas.js?v=37';
import { tipo, toque as livro } from './livros.js?v=37';
const $ = i => document.getElementById(i);
let U, M_; export const ligar = (u, m) => { U = u; M_ = m; };
export const pgs = n => n === 1 ? '1 página' : n + ' páginas';
export const lendo = () => lista('liv').filter(l => l.st === 'lendo');
export const atual = () => { const L = lendo(); return L.find(l => l.id === um('livro', '')) || L[L.length - 1] || null; };
const suas = id => lista('pag').filter(p => p.l === id);
export const lidas = l => (l.pi || 0) + suas(l.id).reduce((s, p) => s + p.n, 0);
export const falta = l => l.pt ? Math.max(0, l.pt - lidas(l)) : Infinity;
// Romance e livro da área dela andam no próprio livro, mas não entram nas 100 páginas do mês.
export const contaNoMes = p => { const l = p.l && E().liv[p.l]; return !l || l.del || !['rom', 'pro'].includes(tipo(l)); };
const titulo = () => `Livro de ${M_.nome(M_.agora(), 0)}`;
function andamento(l) {
  const n = lidas(l), pc = l.pt ? Math.min(100, n / l.pt * 100) : 0;
  return `<div class="lmt"><span class="lmc t_${tipo(l)}" aria-hidden="true">${U.esc(l.t)}</span><div><b>${U.esc(l.t)}</b><em>${l.pt ? `<strong>${n}</strong> de ${pgs(l.pt)}` : `<strong>${n}</strong> ${n === 1 ? 'página lida' : 'páginas lidas'}`}</em>${l.pt ? `<i class="lmb" aria-hidden="true"><i style="width:${pc}%"></i></i><p>${falta(l) ? `${falta(l) === 1 ? 'Falta 1 página' : 'Faltam ' + pgs(falta(l))}` : 'Você chegou ao fim'}</p>` : ''}</div></div>`;
}
function semana(l) {
  const P = suas(l.id), D = [6, 5, 4, 3, 2, 1, 0].map(i => mais(-i)), V = D.map(d => P.filter(p => p.d === d).reduce((s, p) => s + p.n, 0)), m = Math.max(...V, 1);
  return `<div class="lms" role="img" aria-label="Páginas dos últimos sete dias: ${D.map((d, i) => `dia ${+d.slice(8)}, ${V[i]}`).join('; ')}">${D.map((d, i) => `<span><b>${V[i] || ''}</b><i class="${V[i] ? 'f' : ''}" style="height:${V[i] ? Math.max(8, Math.round(V[i] / m * 48)) : 4}px"></i><em>${i === 6 ? 'hoje' : SD[wd(d)]}</em></span>`).join('')}</div>`;
}
export function desenha() {
  const l = atual(), h = l ? `<section class="lm">${andamento(l)}${semana(l)}<button class="bt larga" data-l="${falta(l) ? 'ler' : 'fim'}">${falta(l) ? 'Anotar páginas de hoje' : 'Terminei este livro'}</button></section>` : `<section class="lm lmv"><p class="avh">${titulo().toLowerCase()}</p><p>Coloque o livro e o número de páginas. Depois é só dizer quantas leu no dia.</p><button class="bt larga" data-b="comeca">Escolher o livro</button></section>`;
  $('lm-m').innerHTML = $('lm-e').innerHTML = h; $('lm-j').innerHTML = M_.qual() === M_.agora() ? `<section class="se"><h3>${titulo()}</h3>${h}</section>` : '';
}
export function abre(erro = '', v = '') {
  const l = atual(), T = lendo(), u = l ? suas(l.id).pop() : lista('pag').filter(p => p.d?.startsWith(M_.agora())).pop(), { esc } = U;
  U.abre(l ? titulo() : 'Quantas páginas você leu?', `${l ? andamento(l) : ''}${T.length > 1 ? `<div class="esc">${T.map(x => `<button class="tj" data-l="qual" data-i="${esc(x.id)}" aria-pressed="${x.id === l.id}">${esc(x.t)}</button>`).join('')}</div>` : ''}<label class="cp">${l ? 'Quantas páginas você leu hoje' : 'Páginas'}<input id="np" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(v)}"></label><p class="er" id="ne" role="alert">${esc(erro)}</p><div class="li"><button class="bt" data-m="somar">Somar</button>${l ? `<button class="lk" data-l="fim">Terminei o livro</button><button class="lk" data-b="abre" data-i="${esc(l.id)}">Editar o livro</button><button class="lk" data-b="comeca">Começar outro livro</button>` : '<button class="lk" data-b="comeca">Escolher o livro do mês</button><button class="lk" data-b="novo">Terminei um livro</button>'}${u ? `<button class="lk" data-tira="pag" data-i="${esc(u.id)}">Tirar a última (${pgs(u.n)})</button>` : ''}</div>`); $('np').focus();
}
// Devolve o aviso quando o número passa do fim do livro.
export function passou(n) { const l = atual(), f = l ? falta(l) : Infinity; return n <= f ? '' : f ? `Neste livro ${f === 1 ? 'falta só 1 página' : `faltam só ${f} páginas`}. Se o total mudou, toque em Editar o livro.` : 'Você já chegou ao fim deste livro. Toque em Terminei o livro.'; }
export const soma = (n) => por('pag', '', { n, d: key(), ...(atual() ? { l: atual().id } : {}) });
export function toque(D, b) { if (D.l === 'ler') abre(); else if (D.l === 'fim') livro({ b: 'termina', i: atual().id }, b); else if (D.l === 'qual') { const v = $('np').value; por('um', 'livro', { x: D.i }); U.draw(); abre('', v); } }
