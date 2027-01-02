// O ano em revistas: cada mês tem capa, metas, fotos e lembranças próprias. Tudo é separado pela data,
// então a virada do mês acontece sozinha e o mês que passou continua guardado.
import { E, por, tirar, lista, um } from './estado.js?v=37';
import { key } from './datas.js?v=37';
import { R } from './dinheiro.js?v=37';
import { gastou } from './grana.js?v=37';
import * as N from './nuvem.js?v=37';
import * as DS from './desejos.js?v=37';
import { desenho } from './folhinha.js?v=37';
import { arte } from './icones.js?v=37';
import * as V from './livros.js?v=37';
import * as LM from './leitura.js?v=37';
let U, aberto = '', vendo = ''; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), PAG = 100, FOTOS = 5;
export const agora = () => key().slice(0, 7);
export const qual = () => aberto || agora();
export const nome = (m, g = 1) => { const t = new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long' }); return g ? t.replace(/^./, c => c.toUpperCase()) : t; };
export const capa = m => N.foto('capa-' + m) || (m === '2027-01' ? N.foto('capa') : '');
const noMes = (x, m) => (x.d || key(new Date(x.ts || 0))).slice(0, 7) === m;
const paginas = m => lista('pag').filter(p => noMes(p, m)), soma = m => paginas(m).filter(LM.contaNoMes).reduce((s, p) => s + p.n, 0);
const livros = m => V.lidos().filter(l => noMes(l, m));
export const metas = m => lista('mm').filter(x => x.rep ? m >= x.m && (!x.ate || m <= x.ate) : x.m === m);

// Livro da área dela tem meta própria: aqui contam os outros.
function leitura(m) { const l = livros(m).filter(x => V.tipo(x) !== 'pro').length, p = soma(m); return { ok: l > 0 || p >= PAG, pc: l ? 100 : Math.min(100, p), tx: l ? `${l === 1 ? 'Um livro lido' : l + ' livros lidos'}${p ? `, ${p} páginas` : ''}` : `${p} de ${PAG} páginas` }; }
function momentos(m) { const n = N.fotosDe(m).length; return { ok: n >= FOTOS, pc: Math.min(100, n / FOTOS * 100), tx: `${n} de ${FOTOS}` }; }
// Leitura enche uma fileira de dez livrinhos, um a cada dez páginas. Fotos enchem cinco lugares com as próprias fotos.
const FLOR = '<svg viewBox="0 0 24 24"><use href="#flr"/></svg>';
const auto = (t, r, at, fig, d) => `<button class="mg mga ${r.ok ? 'ok_' : ''}" ${at}>${arte(d)}<span><b>${t}</b><em>${r.tx}</em></span>${fig}</button>`;
const figL = r => `<i class="lvz" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${r.pc >= (i + 1) * 10 ? 'f' : ''}"></i>`).join('')}</i>`;
const figF = m => { const F = N.fotosDe(m); return `<i class="ftz" aria-hidden="true">${Array.from({ length: FOTOS }, (_, i) => `<i class="${F[i] ? 'f' : ''}">${F[i] && N.foto(F[i]) ? `<img src="${N.foto(F[i])}" alt="">` : ''}</i>`).join('')}</i>`; };
let buscou = 0; export const trazFotos = () => { const m = agora(); if (Date.now() > buscou && N.fotosDe(m).slice(0, FOTOS).some(f => !N.foto(f))) { buscou = Date.now() + 15000; N.carregarMes(m).then(() => U.draw()); } };
const linha = (x, m) => `<div class="mg ${x.ok?.[m] ? 'ok' : ''}"><button class="mgb" data-m="vermeta" data-i="${U.esc(x.id)}">${arte(desenho({ t: x.t, a: x.a }))}<span><b class="tx">${U.esc(x.t)}</b>${x.rep ? '<em>Todo mês</em>' : ''}</span></button><button class="ck tkf" data-m="feita" data-i="${U.esc(x.id)}" data-k="${m}" aria-pressed="${!!x.ok?.[m]}" aria-label="Marcar ${U.esc(x.t)}">${FLOR}</button></div>`;
// Metas do mês em uma área. Leitura e fotos se contam sozinhas.
export const htmlMetas = (m, area) => { const h = (!area || area === 'pes' ? auto('Ler um livro ou 100 páginas', leitura(m), m === agora() ? 'data-m="ler"' : 'disabled', figL(leitura(m)), 'livro') + auto('Guardar 5 fotos de momentos bons', momentos(m), area ? `data-m="abre" data-k="${m}"` : 'data-m="pega"', figF(m), 'foto') : '') + metas(m).filter(x => !area || x.a === area).map(x => linha(x, m)).join(''); return h && `<div class="mgs">${h}</div>`; };

// O alto do Mural: as cinco fotos do mês, com lugar marcado para as que faltam.
let busca = 0;
function quadro(h) {
  const F = N.fotosDe(h), n = F.length, n_ = nome(h, 0); $('vb').innerHTML = `<section class="qdr"><h3>5 fotos de ${n_}</h3><p class="avh">${!n ? 'os momentos bons' : n < FOTOS ? `${n === 1 ? 'uma guardada' : n + ' guardadas'}, ${FOTOS - n === 1 ? 'falta 1' : 'faltam ' + (FOTOS - n)}` : n === FOTOS ? 'As cinco estão aqui' : `${n} guardadas`}</p><div class="cl5"><svg class="cle e1" viewBox="0 0 24 24" aria-hidden="true"><use href="#flr"/></svg><svg class="cle e2" viewBox="0 0 24 24" aria-hidden="true"><use href="#flr"/></svg>${Array.from({ length: FOTOS }, (_, i) => F[i] ? `<button class="p5 q${i} im" data-m="ver" data-i="${U.esc(F[i])}" aria-label="Abrir a foto ${i + 1}"><i>${N.foto(F[i]) ? `<img src="${N.foto(F[i])}" alt="">` : ''}</i></button>` : `<button class="p5 q${i} vz_" data-m="pega" aria-label="Colocar a foto ${i + 1}"><i>${i === n ? U.MAIS : arte(['foto', 'sol', 'coracao', 'estrela', 'xicara'][i])}</i></button>`).join('')}</div>${n >= FOTOS ? `<button class="lk" data-m="abre" data-k="${h}">${n > FOTOS ? 'Ver todas e colocar mais' : 'Colocar mais'}</button>` : ''}</section>`;
  if (Date.now() > busca && $('app').dataset.t === 'mural' && F.slice(0, FOTOS).some(f => !N.foto(f))) { busca = Date.now() + 15000; N.carregarMes(h).then(() => quadro(h)); }
}
export function desenha() {
  const { esc, MAIS } = U, h = agora(), ano = h.slice(0, 4), T = Array.from({ length: 12 }, (_, i) => `${ano}-${String(i + 1).padStart(2, '0')}`), marca = esc(um('nome', ano));
  $('ano_').textContent = ano;
  // Cada mês tem cor e desenho próprios enquanto a capa não chega.
  const FIG = ['estrela', 'mascara', 'folha', 'ovo', 'coracao', 'bandeira', 'xicara', 'lapis', 'flor', 'abobora', 'vela', 'sol'];
  $('revs').innerHTML = [h, ...T.filter(m => m !== h)].map(m => { const c = capa(m), f = m > h, i = +m.slice(5) - 1; return `<button class="rv ${m === h ? 'gd' : ''} ${f ? 'fu' : ''} ${c && !f ? '' : 'k' + i % 6}" data-m="abre" data-k="${m}" ${f ? 'disabled' : ''} aria-label="${nome(m)}${f ? ', em breve' : ''}">${c && !f ? `<img src="${c}" alt="">` : `<b>${marca}</b>${arte(FIG[i])}<span>${nome(m)}</span>`}</button>`; }).join('');
  quadro(h);
  if (!aberto) return;
  const m = aberto, c = capa(m), F = N.fotosDe(m), n = nome(m, 0), Pg = l => paginas(m).filter(p => p.l === l.id).reduce((s, p) => s + p.n, 0), L = [...livros(m), ...lista('liv').filter(l => Pg(l) && !livros(m).some(x => x.id === l.id))], g = gastou(m + '-01', m + '-31');
  $('mcapa').innerHTML = c ? `<img src="${c}" alt="Capa de ${n}">` : `<div class="sc"><h2>${nome(m)}</h2><button class="bt" data-foto="capa">Colocar a capa</button></div>`;
  document.querySelector('#mes .tc').hidden = !c;   $('mmetas').innerHTML = htmlMetas(m); $('tmetas').textContent = `Metas de ${n}`;
  const vagas = Math.max(0, FOTOS - F.length);
  $('mfotos').innerHTML = F.map(f => `<button class="fo" data-m="ver" data-i="${esc(f)}" aria-label="Abrir foto">${N.foto(f) ? `<img src="${N.foto(f)}" alt="">` : ''}</button>`).join('') + '<i class="fo"></i>'.repeat(vagas) + `<button class="fo mf" data-m="pega" aria-label="Colocar fotos">${MAIS}</button>`;
  $('mem').innerHTML = lista('mem').filter(x => noMes(x, m)).map(x => `<button class="ln" data-mem="${esc(x.id)}"><span>${esc(x.t)}</span></button>`).join('') || '<p class="vz">Uma frase já serve para lembrar depois.</p>';
  $('mais_').innerHTML = (L.length ? `<section class="se"><h3>Livros do mês</h3>${L.map(l => `<button class="ln" data-b="abre" data-i="${esc(l.id)}"><span>${esc(l.t)}${l.n || Pg(l) ? `<em>${[l.n ? 'Nota ' + l.n : '', Pg(l) ? LM.pgs(Pg(l)) : ''].filter(Boolean).join(', ')}</em>` : ''}</span></button>`).join('')}</section>` : '') + (g ? `<section class="se"><h3>Dinheiro</h3><div class="ln"><span>Você gastou</span><b>${R(g)}</b></div></section>` : '');
}
export function fecha() { aberto = ''; }
function abreMes(m) { aberto = m; U.ir('mes'); N.carregarMes(m).then(() => { if (aberto === m) desenha(); }); }

const pgs = LM.pgs;
export function anotaPaginas(n) {
  const av = LM.passou(n); if (av) return LM.abre(av, n);
  const id = LM.soma(n), m = agora(), r = leitura(m), f = PAG - soma(m), l = LM.atual(), fim = l && !LM.falta(l), fora = l && !LM.contaNoMes({ l: l.id }); U.draw();
  U.abre(`Mais ${pgs(n)}`, `${l ? `<p class="gdf">${U.esc(l.t)}</p><p>${fim ? 'Você chegou ao fim do livro.' : l.pt ? `${LM.lidas(l)} de ${l.pt} páginas.` : `${LM.lidas(l)} páginas lidas.`}</p>` : ''}<p>${fora ? `${V.tipo(l) === 'rom' ? 'Romance' : 'Livro da sua área'} não entra nas 100 páginas do mês.` : r.ok ? `A meta de leitura de ${nome(m, 0)} está feita.` : `${f === 1 ? 'Falta 1' : 'Faltam ' + f} para a meta de ${nome(m, 0)}.`}</p><div class="li">${fim ? '<button class="bt" data-l="fim">Terminei o livro</button><button class="lk" data-sai>Agora não</button>' : '<button class="bt" data-sai>Certo</button>'}<button class="lk" data-tira="pag" data-i="${id}">Desfazer</button></div>`);
}
export const lePaginas = t => { const x = t.match(/^\s*(?:hoje\s+)?(?:eu\s+)?li\s+(?:mais\s+)?(?:umas\s+)?(\d{1,4})\s*(?:p[áa]g|pgs?(?:\s|$))/i); return x && +x[1] > 0 ? +x[1] : 0; };
export function novaMeta(a) {
  const n = nome(agora(), 0);
  U.abre(`Meta de ${n}`, `<textarea id="mt" aria-label="Qual é a meta"></textarea><div class="esc" id="mrep"><button class="tj" data-m="rep" data-i="0" aria-pressed="true">Só em ${n}</button><button class="tj" data-m="rep" data-i="1" aria-pressed="false">Todo mês</button></div><div class="li"><button class="bt" data-m="guardameta" data-a="${a}">Guardar</button></div>`); $('mt').focus();
}
export function toque(D, b) {
  const a = D.m, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'abre') abreMes(D.k);
  else if (a === 'ler') LM.abre();
  else if (a === 'somar') { const n = +$('np').value.replace(/\D/g, ''); if (!n) { $('ne').textContent = 'Coloque quantas páginas.'; return; } anotaPaginas(n); }
  else if (a === 'rep') b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  else if (a === 'guardameta') { const t = $('mt').value.trim(); if (!t) return; por('mm', '', { t, a: D.a, m: agora(), rep: +$('mrep').querySelector('[aria-pressed=true]').dataset.i }); fim(); }
  else if (a === 'feita') { const ok = { ...E().mm[D.i].ok }; ok[D.k] ? delete ok[D.k] : ok[D.k] = 1; por('mm', D.i, { ok }); U.draw(); }
  else if (a === 'vermeta') { const x = E().mm[D.i]; U.abre(x.t, `<p>${x.rep ? 'Volta todo mês.' : `Meta de ${nome(x.m, 0)}.`}</p><div class="li"><button class="bt" data-sai>Fechar</button><button class="lk" data-edita="mm" data-i="${U.esc(D.i)}">Editar</button><button class="lk" data-m="param" data-i="${U.esc(D.i)}">${x.rep ? 'Parar de repetir' : 'Apagar'}</button></div>`); }
  // Parar de repetir não apaga os meses que já passaram.
  else if (a === 'param') { const x = E().mm[D.i], h = agora(); if (x.rep && x.m < h) { const d = new Date(h + '-15T12:00'); d.setMonth(d.getMonth() - 1); por('mm', D.i, { ate: key(d).slice(0, 7) }); } else tirar('mm', D.i); fim(); }
  else if (a === 'pega') $('arqs').click();
  else if (a === 'ver') { vendo = D.i; U.abre(nome(qual()), `<img class="gf" src="${N.foto(D.i)}" alt=""><div class="li"><button class="bt" data-sai>Fechar</button><button class="lk" data-m="tirafoto">Apagar a foto</button></div>`); }
  else if (a === 'tirafoto') { b.disabled = true; N.apagarFoto(vendo).then(fim).catch(() => U.abre('Não deu certo', '<p>A foto continua guardada. Confira a internet e tente de novo.</p><div class="li"><button class="bt" data-sai>Certo</button></div>')); }
}
export async function receber(files, reduzir) {
  const m = qual(), T = [...files]; let n = 0;
  U.abre('Guardando', `<p id="lg" role="status"></p>`);
  for (const f of T) { if ($('lg')) $('lg').textContent = `Foto ${n + 1} de ${T.length}`; try { await N.guardarFoto(`m-${m}-${Date.now().toString(36)}${n}`, await reduzir(f, 1080, .8)); n++; } catch { break; } }
  U.draw();
  if (n < T.length) U.abre('Faltou foto', `<p>${n ? `${n} de ${T.length} ficaram guardadas.` : 'Nenhuma foi guardada.'} Confira a internet e tente as outras de novo.</p><div class="li"><button class="bt" data-sai>Certo</button></div>`); else $('dlg').close();
}
// Primeira vez que ela abre num mês novo: mostra o que ficou guardado no anterior.
export function virada() {
  const h = agora(), v = um('mes', ''); if (v === h) return; if ($('dlg').open) return;
  por('um', 'mes', { x: h }); if (!v || v > h) return;
  const M = metas(v).filter(x => x.rep), ok = M.filter(x => x.ok?.[v]).length, f = N.fotosDe(v).length, n = nome(v, 0), L = (t, x) => `<div class="ln"><span>${t}</span><b>${x}</b></div>`;
  U.abre(`${nome(v)} ficou guardado`, `<div style="margin-top:16px">${DS.quantos(v) ? L('Desejos', `${DS.feitos(v)} de ${DS.quantos(v)}`) : ''}${L('Leitura', leitura(v).tx.replace(' de 100', ''))}${L('Fotos', momentos(v).tx)}${M.length ? L('Metas de todo mês', `${ok} de ${M.length}`) : ''}</div>${f < FOTOS ? `<p class="no" style="margin-top:16px">Ainda dá para colocar as fotos que faltam.</p>` : ''}<div class="li"><button class="bt" data-m="abre" data-k="${h}">Fazer os 5 desejos de ${nome(h, 0)}</button><button class="lk" data-m="abre" data-k="${v}">Rever ${n}</button></div>`);
}
