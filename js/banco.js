// Duas coisas rápidas da grana: o extrato do domingo e o dinheiro da pizzaria.
import { E, por, tirar } from './estado.js?v=17';
import { key, mais } from './datas.js?v=17';
import { R } from './dinheiro.js?v=17';
import * as F from './fin.js?v=17';
import * as G from './grana.js?v=17';
import { texto, ler, comparar, virar } from './extrato.js?v=17';
const { campo, sel, chips, marcado, val, din, DEC, ERRO, erro, fim, dt, opCat } = G, $ = i => document.getElementById(i), H = key, L = c => F.L(E(), c);
const bt = (t, a) => `<button class="bt" ${a}>${t}</button>`, lk = (t, a) => `<button class="lk" ${a}>${t}</button>`, li = h => `<div class="li">${h}</div>`;
const INI = '2027-01-01'; // pedido dela: dezembro não conta
let U, x = null, antes = []; const esc = t => U.esc(t);
export const ligar = u => { U = u; };
const DIA = d => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0], sozinha = () => G.contas().find(c => c.nova && !L('mov').some(m => m.con === c.id || m.dst === c.id));

// ---------- pizzaria ----------
const ultima = () => L('mov').filter(m => m.tp === 'rec' && /^pizzaria$/i.test(m.t || '')).sort((a, b) => a.pg < b.pg ? -1 : a.pg > b.pg ? 1 : a.ts - b.ts).pop();
function pizzaria() {
  const u = ultima(), din_ = u ? E().con[u.con]?.tp === 'carteira' : false, B = G.contas().filter(c => c.tp !== 'carteira'), san = B.find(c => c.id === u?.con) || B.find(c => /santander/i.test(c.t)) || B[0];
  U.abre('Pizzaria', `${campo('pz', 'Quanto recebeu', din(u?.v), '0,00', DEC)}<p class="rt">Quando</p>${chips('pzd', [0, -1, -2].map(n => [mais(n), n ? n === -1 ? 'Ontem' : DIA(mais(n)).replace(/^./, c => c.toUpperCase()) : 'Hoje']), H())}<p class="rt">Como</p>${chips('pzc', [['pix', 'Pix'], ['din', 'Dinheiro']], din_ ? 'din' : 'pix')}${B.length > 1 ? sel('pzb', 'Se foi Pix, caiu onde', B.map(c => [c.id, c.t]), san?.id) : ''}${ERRO}${li(bt('Guardar', 'data-g="pzs"') + lk('Foi outro dia', 'data-g="pzo"'))}`); $('pz').focus(); $('pz').select();
}
function contaPz() {
  if (marcado('pzc') === 'din') return G.contas().find(c => c.tp === 'carteira')?.id || por('con', '', { t: 'Carteira', tp: 'carteira', si: 0, sd: mais(-2), nova: 0 });
  return $('pzb')?.value || G.contas().find(c => c.tp !== 'carteira')?.id || G.primeira();
}
const movPz = (v, d) => ({ tp: 'rec', t: 'Pizzaria', v, d, pg: d, c: 'ext', s: '', fp: marcado('pzc') === 'din' ? 'dinheiro' : 'pix', con: contaPz() });

// ---------- extrato ----------
// No domingo aparece o lembrete; se ela esquecer, ele espera.
export function lembrete() { const u = E().um.extrato?.x || '', w = new Date(H() + 'T12:00').getDay(), dom = mais(-w); return u < dom && (u || !w); }
function pedir() {
  const C = G.contas().filter(c => c.tp !== 'carteira' && c.id !== sozinha()?.id), p = C.find(c => c.ext) || C.find(c => /santander/i.test(c.t));
  U.abre('Extrato do banco', `<ol class="pas"><li>No Santander, toque em Exportar extrato.</li><li>Escolha <strong>Últimos 15 dias</strong> e <strong>CSV</strong>.</li><li>Toque em Salvar em Arquivos.</li><li>Volte aqui e escolha o arquivo.</li></ol><p class="no">Dia repetido não tem problema: o que já entrou não entra de novo.</p>${sel('xb', 'De qual conta', [...C.map(c => [c.id, c.t]), ...(C.some(c => /santander/i.test(c.t)) ? [] : [['', 'Santander (conta nova)']])], p?.id || '')}${li(bt('Escolher o arquivo', 'data-g="extarq"') + lk('Agora não', 'data-sai'))}`);
}
export async function arquivo(file) {
  const con = x?.con ?? ''; let t; const nao = (a, b) => U.abre(a, `<p>${b}</p>${li(bt('Escolher outro', 'data-g="ext"') + lk('Agora não', 'data-sai'))}`);
  try { t = texto(await file.arrayBuffer()); } catch { return nao('Não consegui abrir', 'Tente exportar o extrato de novo.'); }
  if (!t) return nao('Este é PDF ou Excel', 'No banco, na hora de exportar, marque CSV. É o que o painel lê sem errar.');
  const r = ler(t, H()); if (!r) return nao('Não achei o extrato', 'O arquivo precisa ter a data, a descrição e o valor. Nada foi guardado.'); if (!r.o.length) return nao('Extrato vazio', 'Não tem nenhum movimento nesse período.');
  const fora = r.o.filter(y => y.d < INI).length; r.o = r.o.filter(y => y.d >= INI); if (!r.o.length) return nao('Ainda só tem dezembro', 'O painel conta a partir de 1º de janeiro. Nada foi guardado. Tente quando já tiver algum movimento deste ano.');
  x = { con, r, fora, itens: comparar(r, E(), con, H()) }; confere();
}
const TIPO = { des: 'gasto', rec: 'entrada', tra: 'transferência', fat: 'pagamento de fatura', amo: 'parcela de dívida' };
function confere() {
  const A = x.itens, N = A.map((y, i) => [y, i]).filter(([y]) => !y.ja), q = A.filter(y => y.sim), ja = A.length - N.length, s = f => q.filter(f).reduce((a, y) => a + Math.abs(y.v), 0), sem = q.filter(y => ['des', 'rec'].includes(y.tp) && !y.c).length;
  U.abre('Confira antes', `<p>${q.length ? `${q.length === 1 ? '1 movimento novo' : q.length + ' movimentos novos'}. Entrou ${R(s(y => y.v > 0))}, saiu ${R(s(y => y.v < 0))}.` : 'Tudo deste extrato já está anotado.'}</p><p class="no" style="margin-top:8px">${ja && q.length ? `${ja === 1 ? 'Um já estava anotado e não entra de novo.' : ja + ' já estavam anotados e não entram de novo.'} ` : ''}${sem ? `${sem === 1 ? 'Um está' : sem + ' estão'} sem categoria: toque para escolher. Na próxima vez o painel lembra.` : ''}${x.fora ? ` ${x.fora === 1 ? '1 movimento' : x.fora + ' movimentos'} de dezembro ${x.fora === 1 ? 'ficou' : 'ficaram'} de fora.` : ''}${x.r.ruim ? ` ${x.r.ruim} ${x.r.ruim === 1 ? 'linha não foi lida' : 'linhas não foram lidas'}.` : ''}</p><div style="margin-top:16px">${N.slice().reverse().map(([y, i]) => `<div class="ln ${y.sim ? '' : 'fo_'}"><button data-g="exte" data-i="${i}">${esc(y.t)}<em>${y.nota && !y.sim ? `<strong>${esc(y.nota)}</strong>` : `${dt(y.d)}, ${y.pend ? 'já era esperado' : esc(['des', 'rec'].includes(y.tp) ? F.nomeCat(E(), y.c, y.s).toLowerCase() : TIPO[y.tp])}`}</em></button><b class="${y.v > 0 ? 'mais' : ''}">${y.v > 0 ? '+ ' : ''}${R(Math.abs(y.v))}</b><button class="ck" data-g="extc" data-i="${i}" aria-pressed="${y.sim}" aria-label="Incluir ${esc(y.t)}">${U.CIR}</button></div>`).join('')}</div>${li(bt(q.length ? 'Guardar' : 'Certo', 'data-g="exts"') + lk('Deixar para depois', 'data-sai'))}`);
}
function edita(i, tp) {
  const y = x.itens[i]; x.e = i; tp ||= y.tp; const O = G.contas().filter(c => c.id !== x.con), K = G.cartoes(), T = [[y.v > 0 ? 'rec' : 'des', y.v > 0 ? 'Entrada' : 'Gasto'], ...(O.length ? [['tra', 'Entre as minhas contas']] : []), ...(y.v < 0 && K.length ? [['fat', 'Fatura do cartão']] : [])];
  U.abre('Corrigir', `<p>${R(Math.abs(y.v))}, ${dt(y.d).toLowerCase()}</p><p class="no">No banco: ${esc(y.x)}</p>${y.pend ? `<p class="no">Ligado a ${esc(y.pend.t)}, que você já esperava.</p>${li(bt('Está certo', 'data-g="extl"') + lk('Não é isso', 'data-g="extn"'))}` : `${campo('xt', 'Nome', y.t)}${T.length > 1 ? sel('xk', 'O que foi', T, tp, 'data-muda="xk"') : ''}<div id="xcat" ${['tra', 'fat'].includes(tp) ? 'hidden' : ''}>${sel('xc', 'Categoria', opCat(y.v > 0 ? 'rec' : 'des'), y.c ? y.c + (y.s ? '|' + y.s : '') : '')}</div><div id="xtra" ${tp === 'tra' ? '' : 'hidden'}>${O.length ? sel('xo', y.v > 0 ? 'Veio de' : 'Foi para', O.map(c => [c.id, c.t]), y.outra || O[0].id) : ''}</div><div id="xfat" ${tp === 'fat' ? '' : 'hidden'}>${K.length ? sel('xca', 'Qual cartão', K.map(c => [c.id, c.t]), y.car || K[0].id) : ''}</div>${ERRO}${li(bt('Pronto', 'data-g="extv"') + lk('Voltar sem mudar', 'data-g="extl"'))}`}`);
}
document.addEventListener('change', e => { if (e.target.id === 'xk') for (const [i, t] of [['xtra', 'tra'], ['xfat', 'fat'], ['xcat', '']]) $(i).hidden = t ? e.target.value !== t : ['tra', 'fat'].includes(e.target.value); });
const grava = (c, id, d) => { antes.push([c, id, E()[c][id] ? { ...E()[c][id] } : null]); por(c, id, d); };
// O banco é a prova de quanto foi pago. Se faltava compra na fatura, o total dela sobe até o que saiu da conta.
function fatura(y, con) {
  const k = F.um(E(), 'car', y.car), v = Math.abs(y.v), T = F.faturas(E(), k, H()), alvo = y.pend?.f || (T.filter(f => f.falta > 0).sort((a, b) => Math.abs(new Date(a.ve) - new Date(y.d)) - Math.abs(new Date(b.ve) - new Date(y.d)))[0]?.f) || F.mesDe(y.d), f = F.fatura(E(), k, alvo, H());
  if (v > f.falta) grava('faj', `${k.id}_${alvo}`, { car: k.id, fm: alvo, v: f.pago + v });
  for (const i of f.it) if (i.prev && i.v > 0 && i.d <= y.d) { const r = E().rec[i.rec]; grava('mov', 'r_' + i.k, { tp: 'des', t: r.t, v: i.v, d: i.d, pg: '', car: k.id, con: '', c: r.c || '', s: r.s || '', rec: i.rec, n: 1 }); }
  const b = `f_${k.id}_${alvo}_`; grava('mov', b + Object.keys(E().mov).filter(i => i.startsWith(b)).length, { tp: 'fat', t: 'Fatura ' + k.t, v, d: y.d, pg: y.d, con, car: k.id, fm: alvo, xt: y.xt });
}
function guarda() {
  const Q = x.itens.filter(y => y.sim), r = x.r, ini = r.o.reduce((a, y) => y.d < a ? y.d : a, r.fim); antes = []; let con = x.con, nova = !con;
  if (nova) { con = sozinha()?.id || 'san' + Date.now().toString(36); grava('con', con, { t: 'Santander', tp: 'corrente', si: 0, sd: ini, nova: 0, arq: 0 }); } else if (E().con[con].nova) { nova = true; grava('con', con, { nova: 0, sd: ini }); }
  const ruins = []; for (const y of Q) { if (y.tp === 'fat') { fatura(y, con); continue; } const [id, m] = virar(y, con), todo = y.pend?.tipo === 'mov' ? { ...E().mov[id], ...m } : m; if (y.pend?.tipo === 'div') m.dv = E().div[m.div].ac || 0; if (F.confere(E(), todo, H())) { ruins.push(y); continue; } grava('mov', id, m); }
  for (const y of x.itens) if (y.liga) grava('mov', y.liga, { xt: y.xt }); // o que ela anotou à mão fica ligado à linha do banco
  grava('con', con, { ext: r.fim }); grava('um', 'extrato', { x: H() }); x.con = con;
  const c = () => F.um(E(), 'con', con); let dif = 0; if (r.saldo != null) { dif = r.saldo - F.saldo(E(), c(), r.fim); if (nova && dif) { grava('con', con, { si: (c().si || 0) + dif }); dif = 0; } } x.dif = dif;
  U.draw(); const n = Q.length - ruins.length;
  U.abre('Guardado', `<p>${n ? `${n === 1 ? '1 movimento entrou' : n + ' movimentos entraram'} em ${esc(c().t)}.` : 'Nada novo para guardar.'}</p>${ruins.length ? `<p class="av_">Não entrou: ${ruins.map(y => esc(y.t)).join(', ')}.</p>` : ''}${r.saldo == null ? (nova ? '<p>O arquivo não traz o saldo. Coloque quanto tem na conta hoje.</p>' : '') : dif ? `<p>No banco, o saldo de ${dt(r.fim).toLowerCase()} é ${R(r.saldo)}. Aqui está ${R(r.saldo - dif)}. A diferença é o que não foi anotado.</p>` : `<p>O saldo bate com o do banco: ${R(r.saldo)}.</p>`}${li((dif ? bt('Acertar com o banco', 'data-g="exta"') : r.saldo == null && nova ? bt('Colocar o saldo', `data-g="fcon" data-i="${esc(con)}"`) : bt('Certo', 'data-sai')) + lk('Desfazer', 'data-g="extd"') + (dif ? lk('Deixar assim', 'data-sai') : ''))}`);
}
function desfaz() { for (const [c, id, a] of antes.splice(0).reverse()) { tirar(c, id); if (a) { const { ts, ...y } = a; por(c, id, y); } else por(c, id, { del: 2 }); } fim(); } // del 2: desfeito, pode entrar de novo

export function toque(D) {
  const a = D.g;
  if (a === 'pz') pizzaria();
  else if (a === 'pzs') { const v = val('pz'), d = marcado('pzd'); if (v <= 0) return erro('Coloque quanto recebeu.'), true; const m = movPz(v, d), e = F.confere(E(), m, H()); if (e) return erro(e), true; por('mov', '', m); fim(); }
  else if (a === 'pzo') G.formMov(movPz(Math.max(0, val('pz')), H()), '', 'Pizzaria');
  else if (a === 'ext') pedir();
  else if (a === 'extarq') { x = { con: $('xb').value }; $('arqe').click(); }
  else if (a === 'extc') { const y = $('dlg').scrollTop, i = x.itens[+D.i]; i.sim = !i.sim; confere(); $('dlg').scrollTop = y; }
  else if (a === 'exte') edita(+D.i);
  else if (a === 'extl') confere();
  else if (a === 'extn') { const y = x.itens[x.e]; y.pend = null; y.tp = y.v > 0 ? 'rec' : 'des'; y.t = y.t0 || y.t; [y.c, y.s] = F.adivinha(E(), y.t, y.tp); edita(x.e); }
  else if (a === 'extv') { const y = x.itens[x.e], [c, s] = $('xc').value.split('|'); y.tp = $('xk')?.value || y.tp; y.t = $('xt').value.trim() || y.t; y.c = c; y.s = s || ''; y.outra = $('xo')?.value || ''; y.car = $('xca')?.value || ''; y.sim = true; y.nota = ''; confere(); }
  else if (a === 'exts') guarda();
  else if (a === 'exta') { const c = F.um(E(), 'con', x.con); por('con', x.con, { si: (c.si || 0) + x.dif }); fim(); }
  else if (a === 'extd') desfaz();
  else return false; return true;
}
