// A frente da Grana: o que sobra, anotar, o que vence e as portas para o resto. As outras partes estão em financas.js.
import { E, por, tirar } from './estado.js?v=37';
import { key, mais, sem } from './datas.js?v=37';
import { R, lerGasto, lerRecibo, valor, posso } from './dinheiro.js?v=37';
import { lerImagem } from './recibo.js?v=37';
import { ic, arte } from './icones.js?v=37';
import { desenho } from './folhinha.js?v=37';
import * as F from './fin.js?v=37';
import * as N from './nuvem.js?v=37';
let U, f = null, anexo = '';
const $ = i => document.getElementById(i), L = c => F.L(E(), c), H = key, esc = t => U.esc(t);
let extDia = () => false; export const ligar = (u, dia) => { U = u; if (dia) extDia = dia; };
export const din = c => c ? (c < 0 ? '-' : '') + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '';
export const val = id => { const s = $(id).value.trim(); return valor(s) * (/^[-−]/.test(s) ? -1 : 1); };
export const campo = (id, r, v = '', p = '', x = '') => `<label class="cp">${r}<input id="${id}" value="${esc(v)}" placeholder="${p}" autocomplete="off" ${x}></label>`;
export const DEC = 'inputmode="decimal"', INT = 'inputmode="numeric" maxlength="3"';
export const sel = (id, r, o, v = '', x = '') => `<label class="cp">${r}<select id="${id}" ${x}>${o.map(([k, t, g]) => g ? `<optgroup label="${esc(t)}">${g.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</optgroup>` : `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
export const chips = (id, o, v) => `<div class="esc" id="${id}">${o.map(([k, t]) => `<button class="tj" data-g="chip" data-i="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
export const marcado = id => $(id)?.querySelector('[aria-pressed=true]')?.dataset.i || '';
export const ERRO = '<p class="er" id="ge" role="alert"></p>', bt = (t, a) => `<button class="bt" ${a}>${t}</button>`, lk = (t, a) => `<button class="lk" ${a}>${t}</button>`, li = h => `<div class="li">${h}</div>`;
export const erro = t => { const e = $('ge'); e.textContent = t; if (t) e.scrollIntoView({ block: 'nearest' }); };
export const fim = () => { $('dlg').close(); U.draw(); };
export const dt = d => d === H() ? 'Hoje' : d === mais(-1) ? 'Ontem' : d === mais(1) ? 'Amanhã' : +d.slice(8) + '/' + +d.slice(5, 7) + (d.slice(0, 4) === H().slice(0, 4) ? '' : '/' + d.slice(2, 4));
export const contas = () => L('con').filter(c => !c.arq), cartoes = () => L('car').filter(c => !c.arq);
// Ela pode anotar sem cadastrar nada: a primeira conta nasce sozinha.
export function primeira() { if (!contas().length) por('con', 'c0', { t: 'Minha conta', tp: 'corrente', si: 0, sd: H(), nova: 1, arq: 0 }); return contas()[0].id; }
export const opCat = tp => [['', 'Sem categoria'], ...Object.values(F.cats(E())).filter(c => c.tp === tp && !c.oc).map(c => ['', c.t, [[c.id, c.t], ...c.s.filter(s => !s.oc).map(s => [c.id + '|' + s.id, '    ' + s.t])]])];
export const opCon = (car, m) => [...contas().map(c => ['con:' + c.id, c.t]), ...(car ? cartoes().map(c => ['car:' + c.id, 'Cartão ' + c.t]) : []), ...(m?.con && E().con[m.con]?.arq ? [['con:' + m.con, E().con[m.con].t]] : []), ...(m?.car && E().car[m.car]?.arq ? [['car:' + m.car, 'Cartão ' + E().car[m.car].t]] : [])];
export const quem = (id, m = {}) => { const [a, b] = $(id).value.split(':'); return a === 'car' ? { car: b, con: '' } : { con: b, car: '' }; };
export const icCat = (c, mt) => { const k = F.cats(E())[c]; return k ? ic(k.ic, k.cor) : ic({ tra: 'troca', fat: 'cartao', apo: 'grafico', res: 'grafico', gua: 'pote', ret: 'pote', emp: 'papel' }[mt] || 'papel', 7); };
const NOMES = { rec: 'Entrada', des: 'Gasto', tra: 'Transferência', fat: 'Pagamento de fatura', apo: 'Aplicação', res: 'Resgate', gua: 'Guardado no cofre', ret: 'Tirado do cofre', emp: 'Empréstimo recebido', amo: 'Parcela de dívida', ren: 'Rendimento', est: 'Estorno', aju: 'Ajuste de fatura' };
export const nomeTp = NOMES;
// Uma linha de extrato. Cada tipo diz o que é, e o sinal mostra se entrou ou saiu.
export function linha(x) {
  const mais_ = x.re > 0 || ['res', 'ret', 'emp', 'est'].includes(x.mt), neutro = x.mt === 'tra' || x.mt === 'aju', s = E(), onde = x.car ? s.car[x.car]?.t : s.con[x.con]?.t, oq = ['rec', 'des'].includes(x.mt) ? F.nomeCat(s, x.c, x.s) : NOMES[x.mt];
  return `<button class="ln" ${x.ev ? `data-g="ev" data-i="${esc(x.ev)}"` : x.rec ? `data-g="evc" data-i="${esc(x.k)}" data-k="${esc(x.rec)}"` : x.id ? `data-g="ver" data-i="${esc(x.id)}"` : 'data-g="nada"'}>${icCat(x.c, x.mt)}<span>${esc(x.t || NOMES[x.mt])}<em>${x.sd ? 'Dia a marcar' : dt(x.d)}, ${esc(oq.toLowerCase())}${onde && contas().length + cartoes().length > 1 ? ', ' + esc(onde) : ''}${x.st === 'previsto' ? ', previsto' : x.st === 'atrasado' ? ', <strong>atrasado</strong>' : ''}</em></span><b class="${mais_ ? 'mais' : ''} ${x.st === 'feito' ? '' : 'pv'}">${x.ab && !x.v ? 'falta o valor' : (neutro ? '' : mais_ ? '+ ' : '') + R(x.v)}</b></button>`;
}
export const quanto = x => !x.ab ? R(x.v) : x.v ? 'perto de ' + R(x.v) : 'falta o valor';
export const linhaEv = e => `<div class="ln"><button data-g="ev" data-i="${esc(e.id)}">${esc(e.t)}<em>${e.at ? `<strong>Atrasado, era ${dt(e.d)}</strong>` : e.sd ? 'Dia a marcar' : dt(e.d)}, ${e.sn > 0 && !e.ab ? '+ ' : ''}${quanto(e)}</em></button><button class="ck" data-g="ev" data-i="${esc(e.id)}" aria-pressed="false" aria-label="Confirmar ${esc(e.t)}">${U.CIR}</button></div>`;

// O que vence nos próximos 7 dias entra na agenda da semana.
export const aVencer = ate => F.pendentes(E(), ate, H()).filter(e => !e.sd).map(e => ({ id: e.id, k: e.d, t: e.t, x: (e.sn > 0 && !e.ab ? '+ ' : '') + quanto(e), h: '', fix: 1 }));
export const vencem = () => aVencer(mais(6)).filter(e => e.k >= mais(-5));
// Conta de dia variável: quando o dia do mês ainda não foi dito, a agenda pergunta. Só um mês por vez, e depois que o anterior passou.
export const pedeDia = () => { const P = F.pendentes(E(), F.dm(F.addM(H().slice(0, 7), 1), 31), H()), v = new Set(), o = []; for (const e of P) { if (e.tipo !== 'rec' || !E().rec[e.rec].dv || v.has(e.rec)) continue; if (e.d >= H() || e.sd) v.add(e.rec); if (e.sd && (E().rec[e.rec].nao || '') <= H()) o.push({ id: e.id, k: H(), h: '', t: e.t, x: `Qual o dia em ${mesN(e.k.slice(-7))}?`, prox: 1, ok: false, fix: 1 }); } return o; };
export const mesN = m => new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long' });
const acha = id => F.pendentes(E(), F.dm(F.addM(H().slice(0, 7), 24), 31), H()).find(x => x.id === id);
export function qualDia(e) {
  if (typeof e === 'string') e = acha(e); if (!e) return; f = e; const m = e.k.slice(-7), r = E().rec[e.rid || e.rec], x = r.dd?.[e.k];
  U.abre(r.t, `<p>Que dia é em ${mesN(m)}?</p>${campo('qdia', 'Dia', x || (e.d.slice(0, 7) === m ? e.d : m + '-01'), '', `type="date" min="${m}-01" max="${F.dm(m, 31)}"`)}${ERRO}${li(bt('Guardar', 'data-g="guardadia"') + (x ? lk('Ainda não sei o dia', 'data-g="semdia"') : lk('Ainda não marquei', 'data-g="semdia"')))}`);
}
export const gastou = (de, ate) => F.tot(F.linhas(E(), de, ate, H()), 'de', 'feito');
export function resumoSemana() {
  const l = F.linhas(E(), sem(), H(), H()).filter(x => x.st === 'feito'), t = F.tot(l, 'de'); if (t <= 0) return '';
  const [c, v] = F.porCat(l)[0]; return `<p>Nesta semana você gastou ${R(t)}. Onde mais foi: ${esc(F.nomeCat(E(), c).toLowerCase())}, com ${R(v)}.</p>`;
}
export const ehGasto = t => /(^|\s)(gastei|paguei|comprei|recebi)(\s|$)/i.test(t) && !!lerGasto(t);

// O pote enche com a parte que sobra de tudo o que ela tem e vai receber.
const pote = p => { const h = Math.max(0, Math.min(1, p)) * 40; return `<svg class="hgp" viewBox="0 0 64 72" aria-hidden="true"><defs><clipPath id="hg-c"><path d="M14 20h36c6 5 8 10 8 17v19a10 10 0 0 1-10 10H16A10 10 0 0 1 6 56V37c0-7 2-12 8-17z"/></clipPath></defs><path d="M14 20h36c6 5 8 10 8 17v19a10 10 0 0 1-10 10H16A10 10 0 0 1 6 56V37c0-7 2-12 8-17z" fill="#fff" stroke="none"/><g clip-path="url(#hg-c)"><path d="M0 ${66 - h}q16 -5 32 0t32 0V72H0z" fill="#E9C37F" stroke="none" ${h < 1 ? 'visibility="hidden"' : ''}/></g><path d="M14 20h36c6 5 8 10 8 17v19a10 10 0 0 1-10 10H16A10 10 0 0 1 6 56V37c0-7 2-12 8-17zM15 9h34v11H15z"/></svg>`; };
// Cada conta para resolver tem o seu botão: um toque e a confirmação já abre pronta.
const fichaEv = e => `<div class="evb ${e.sn > 0 ? 'en' : ''}"><button class="o" data-g="ev" data-i="${esc(e.id)}"><i class="stk t-${e.sn > 0 ? 'fin' : 'pro'}">${arte(desenho({ t: e.t, fix: 1 }))}</i><span>${esc(e.t)}<em>${e.at ? `<strong>Atrasado, era ${dt(e.d)}</strong>` : e.sd ? 'Dia a marcar' : /^\d/.test(dt(e.d)) ? `${new Date(e.d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '').replace(/^./, c => c.toUpperCase())}, ${dt(e.d)}` : dt(e.d)}</em><b>${e.sn > 0 && !e.ab ? '+ ' : ''}${quanto(e)}</b></span></button><button class="evp" data-g="ev" data-i="${esc(e.id)}">${e.ab && !e.v ? 'Pôr valor' : e.sn > 0 ? 'Recebi' : e.sn ? 'Paguei' : 'Feito'}</button></div>`;
export const grande = v => `<p class="n1 ${v < 0 ? 'neg' : ''}"><small>R$</small>${v < 0 ? '−' : ''}${R(Math.abs(v)).replace(/^R\$\s*/, '').replace(/,(\d+)$/, '<small>,$1</small>')}</p>`;
export function desenha() {
  const S = E(), r = F.resumo(S, H()), temRenda = L('rec').some(x => x.tp === 'rec') || r.recR, tem = temRenda || contas().some(c => !c.nova), nova = contas().find(c => c.nova), semValor = F.pendentes(S, F.dm(r.m, 31), H()).filter(e => e.ab && !e.v && e.sn < 0).map(e => e.t);
  const mes = new Date(H() + 'T12:00').toLocaleDateString('pt-BR', { month: 'long' }), lc = (t, v, k) => `<button ${k ? `data-g="lista" data-k="${k}"` : 'data-g="pag" data-i="contas"'} aria-label="${t}: ${R(v)}"><span class="c_${k || 't'}">${t}</span><b>${R(v).replace(/^R\$\s*/, '')}</b></button>`;
  // O que tem e o que entra, de um lado; o que sai, do outro. Dá para comparar sem ler nenhum número.
  const T_ = Math.max(0, r.disp), bar = Math.max(T_ + r.recP, r.comp, 1), pc = v => `style="width:${Math.max(v > 0 ? 2 : 0, v / bar * 100).toFixed(1)}%"`, nota = semValor.length ? `Falta o valor de ${esc(semValor.join(', ').replace(/, ([^,]*)$/, ' e $1'))}, ${r.livre >= 0 ? 'então vai sobrar menos' : 'então vai faltar mais'}.` : '';
  $('livre').innerHTML = tem ? `<div class="hg ${r.livre < 0 ? 'ruim' : ''}">${pote(r.livre / Math.max(1, T_ + r.recP))}<p class="tq">${r.livre >= 0 ? 'Deve sobrar' : 'Vai faltar'} no fim de ${mes}</p>${grande(r.livre)}<div class="hgb" aria-hidden="true"><p><i class="b_t" ${pc(T_)}></i><i class="b_e" ${pc(r.recP)}></i></p><p><i class="b_s" ${pc(r.comp)}></i></p></div><div class="cta">${lc('Tem hoje', r.disp)}${lc('Vai entrar', r.recP, 'e')}${lc('Vai sair', r.comp, 's')}</div>${r.livre > 0 ? `<p class="hgn">Dá <strong>${R(r.dia)} por dia</strong> para mercado, lanche e o resto.</p>` : ''}${nota ? `<p class="hgn">${nota}</p>` : ''}</div>` : `<div class="hg">${pote(0)}<h2 class="r">Quanto tem na conta?</h2><p class="hgn">Olhe o saldo de hoje no seu banco. Depois vem o salário.</p>${bt('Colocar o saldo', 'data-g="saldo"')}</div>`;
  const K = cartoes(), k1 = K.length === 1 && F.faturas(S, K[0], H(), F.addM(r.m, 2)).find(x => x.falta > 0);
  $('acoes').innerHTML = [['gastei', 'Gastei', 'sacola', 'pro'], ['recebi', 'Recebi', 'nota', 'fin'], ['pz', 'Pizzaria', 'pizza', 'pes'], ['posso', 'Posso gastar?', 'duvida', 'esp'], ['recibo', 'Comprovante', 'foto', 'esp'], ['ext', 'Extrato', 'troca', 'pes'], [k1 ? `pag" data-i="cartao" data-k="${esc(K[0].id)}|${k1.f}` : 'pag" data-i="cartoes', 'Fatura', 'cartao', 'fin'], ['frec" data-k="des', 'Nova conta', 'repete', 'pro']].map(([g, t, d, c]) => `<button data-g="${g}"><i class="stk t-${c}">${arte(d)}</i>${t}</button>`).join('');
  const falta = [...(tem && !temRenda ? [['renda', 'Coloque o seu salário', 'Quanto cai e em que dias']] : []), ...(tem && nova ? [['saldo', 'Diga quanto tem na conta hoje', 'Para o número de cima ficar certo']] : [])];
  if (falta.length < 2 && extDia()) falta.unshift(['ext', 'Hora do extrato da semana', 'Leva um minuto']);
  $('passo').innerHTML = falta.map(([a, t, e]) => `<button class="mg mga" data-g="${a}" ${nova ? `data-i="${nova.id}"` : ''}>${arte({ renda: 'nota', saldo: 'carteira', ext: 'troca' }[a])}<span><b>${t}</b><em>${e}</em></span>${U.SETA}</button>`).join('');
  const P = F.pendentes(S, mais(10), H()); $('svence').hidden = !P.length; $('vence').innerHTML = P.slice(0, 6).map(fichaEv).join('') + (P.length > 6 ? lk('Ver todos', 'data-g="pag" data-i="calendario"') : '');
  const G = F.linhas(S, r.m + '-01', H(), H()).filter(x => x.st === 'feito'); $('sga').hidden = !G.length; $('gastos').innerHTML = G.slice(0, 5).map(linha).join('') + (G.length > 5 ? lk('Ver todos', 'data-g="pag" data-i="lancamentos"') : '');
  const cor = ['pro', 'fin', 'pes', 'esp'], O_ = (i, t, v, d, n) => `<button class="gt_ g_${n % 6}" data-g="pag" data-i="${i}">${arte(d)}<span>${t}</span>${v ? `<b>${v}</b>` : `<em>${i === 'patrimonio' ? 'Tudo somado' : 'Ainda vazio'}</em>`}</button>`, P_ = (g, t, v, d, n) => `<button ${g}><i class="stk t-${cor[n % 4]}">${arte(d)}</i>${t}${v ? `<em>${v}</em>` : ''}</button>`, pg = i => `data-g="pag" data-i="${i}"`, fixo = L('rec').filter(x => x.tp === 'des' && !x.ate), q = l => l.length ? R(l.reduce((a, x) => a + (w => x.fr === 'ano' ? Math.round(w / 12) : x.fr === 'sem' ? Math.round(w * 52 / 12) : w)(F.valorRec(S, x).v), 0)) : '';
  $('onde').innerHTML = [['contas', 'Contas', contas().length ? R(r.disp) : '', 'carteira'], ['cartoes', 'Cartões', K.length ? R(K.reduce((a, k) => a + (F.faturas(S, k, H(), F.addM(r.m, 2)).find(x => x.falta > 0)?.falta || 0), 0)) : '', 'cartao'], ['cofres', 'Cofres', L('cof').length ? R(r.cof) : '', 'pote'], ['investimentos', 'Investimentos', L('inv').length ? R(r.inv) : '', 'grafico'], ['dividas', 'Dívidas', L('div').length ? R(r.div) : '', 'papel'], ['patrimonio', 'Patrimônio', '', 'diamante']].map((x, n) => O_(...x, n)).join('');
  const sal = salarios(); $('organiza').innerHTML = [['data-g="renda"', 'Salário', sal.length ? R(sal.reduce((s, x) => s + x.v, 0)) : '', 'nota'], [pg('fixas'), 'Contas fixas', q(fixo.filter(x => !x.ass)), 'repete'], [pg('assinaturas'), 'Assinaturas', q(fixo.filter(x => x.ass)), 'tela'], [pg('orcamento'), 'Orçamento', r.temOrc ? R(r.orcLivre) : '', 'alvo'], [pg('calendario'), 'Calendário', '', 'agenda'], [pg('planejamento'), '12 meses', '', 'estrela'], [pg('numeros'), 'Números', '', 'grafico'], [pg('lancamentos'), 'Lançamentos', '', 'lista'], [pg('relatorios'), 'Relatórios', '', 'papel'], ['data-g="ext"', 'Extrato', '', 'troca'], [pg('ajustes'), 'Ajustes', '', 'ajuste']].map((x, n) => P_(...x, n)).join('');
}

// ---------- movimentação ----------
const FORMAS = [['', 'Não dizer'], ['pix', 'Pix'], ['debito', 'Débito'], ['dinheiro', 'Dinheiro'], ['boleto', 'Boleto'], ['ted', 'Transferência']], PRI = [['', 'Normal'], ['alta', 'Importante'], ['baixa', 'Pode esperar']];
// Mostra o que foi entendido. O essencial na frente; o resto em "Mais detalhes".
export function formMov(m, id = '', titulo = '') {
  primeira(); anexo = m.comp || ''; f = { ...m, id }; const S = E(), t = m.tp, livre = ['des', 'rec', 'tra'].includes(t), corpo = t === 'des' || t === 'rec' || t === 'est', vem = !!id && !m.pg && !m.car && !!m.ve;
  const eu = m.car ? 'car:' + m.car : 'con:' + (m.con || contas()[0].id), det = m.obs || m.fp || m.pri || m.comp || m.pi > 1;
  U.abre(titulo || (id ? NOMES[t] : 'Entendi assim'), `${!id && livre ? chips('gtp', [['des', 'Gasto'], ['rec', 'Entrou'], ...(contas().length > 1 ? [['tra', 'Transferi']] : [])], t) : ''}${campo('gv', 'Valor', din(m.v), '0,00', DEC)}${livre || t === 'est' ? campo('gt', t === 'rec' ? 'De onde veio' : t === 'tra' ? 'Para quê (se quiser)' : 'Com o quê', m.t || '') : ''}${corpo ? sel('gcat', 'Categoria', opCat(t === 'rec' ? 'rec' : 'des'), m.c ? m.c + (m.s ? '|' + m.s : '') : '') : ''}${t === 'amo' ? campo('gju', 'Quanto disso são juros', din(m.ju), '0,00', DEC) : ''}${t === 'ren' && !m.con ? '' : sel('gcon', { rec: 'Caiu onde', tra: 'Saiu de', res: 'Foi para', ret: 'Foi para', emp: 'Caiu onde', est: 'Voltou para' }[t] || 'Paguei com', opCon(t === 'des' || t === 'est', m), eu, 'data-muda="gcon"')}${t === 'tra' ? sel('gdst', 'Foi para', opCon(0, { con: m.dst }), 'con:' + (m.dst || contas().find(c => c.id !== (m.con || contas()[0].id))?.id)) : ''}<div id="gparc" ${m.car && t === 'des' ? '' : 'hidden'}>${campo('gn', 'Em quantas vezes', m.n || 1, '1', INT)}</div>${campo('gd', vem ? 'Vence em' : 'Dia', vem ? m.ve : m.pg || m.d, '', 'type="date"')}${t === 'des' || t === 'rec' ? `<div id="gpago" ${m.car ? 'hidden' : ''}>${chips('gpg', [['1', t === 'rec' ? 'Já recebi' : 'Já paguei'], ['0', t === 'rec' ? 'Vou receber' : 'Vou pagar']], vem ? '0' : '1')}</div>` : ''}<details class="det" ${det ? 'open' : ''}><summary>Mais detalhes</summary>${t === 'des' ? `<div id="gpi_" ${m.car ? '' : 'hidden'}>${campo('gpi', 'Já está em qual parcela', m.pi || 1, '1', INT)}</div>` : ''}${!id && (t === 'des' || t === 'rec') ? sel('grep', 'Repete', [['', 'Não'], ['mes', 'Todo mês'], ['sem', 'Toda semana'], ['ano', 'Todo ano']]) : ''}${livre ? sel('gfp', 'Forma', FORMAS, m.fp || '') + sel('gpri', 'Prioridade', PRI, m.pri || '') : ''}<label class="cp">Observação<textarea id="gob">${esc(m.obs || '')}</textarea></label><button class="lk" data-g="anexo" id="gan">${anexo ? 'Trocar o comprovante' : 'Juntar comprovante'}</button>${anexo ? lk('Ver o comprovante', 'data-g="veranexo"') : ''}</details>${ERRO}${li(bt('Guardar', 'data-g="salva"') + (id && t === 'des' && (m.pg || m.car) ? lk('O dinheiro voltou (estorno)', `data-g="estorna" data-i="${esc(id)}"`) : '') + (id ? lk('Apagar', `data-g="apagamov" data-i="${esc(id)}"`) : ''))}`);
}
function lerForm() { // o que está na tela, sem gravar
  const t = marcado('gtp') || f.tp, q = $('gcon') ? quem('gcon') : { con: f.con || '', car: f.car || '' }, d = $('gd').value, c = ($('gcat')?.value || '').split('|'), m = { ...f, tp: t, v: val('gv'), ...q };
  delete m.id; if ($('gt')) m.t = $('gt').value.trim() || (t === 'rec' ? 'Entrada' : t === 'tra' ? 'Transferência' : t === 'est' ? 'Estorno' : 'Gasto');
  if ($('gcat')) { m.c = c[0]; m.s = c[1] || ''; } if (t === 'tra') { m.dst = $('gdst')?.value.slice(4) || ''; m.car = ''; }
  const naoPago = !m.car && marcado('gpg') === '0'; m.d = naoPago && f.id && f.d ? f.d : d; if (naoPago) { m.ve = d; m.pg = ''; m.d = f.id && f.d ? f.d : d; } else m.pg = m.car && t !== 'fat' ? '' : d;
  if (m.car && t === 'des') { m.n = +$('gn').value || 0; m.pi = +($('gpi')?.value || 1); } else { m.n = 1; m.pi = 1; }
  if (t === 'amo') { m.ju = val('gju'); m.pr = m.v - m.ju; }
  if ($('gfp')) { m.fp = $('gfp').value; m.pri = $('gpri').value; } m.obs = $('gob').value.trim(); m.comp = anexo; return m;
}
function salva() {
  const m = lerForm(), id = f.id, e = F.confere(E(), m, H()) || (m.car && m.tp === 'des' && m.d > H() ? 'A compra no cartão não pode ser em um dia que ainda não chegou.' : ''); if (e) return erro(e);
  if (m.tp === 'est' && m.ref) { const o = E().mov[m.ref], ja = F.L(E(), 'mov').filter(x => x.ref === m.ref && x.id !== id).reduce((s, x) => s + x.v, 0); if (o && m.v > o.v - ja) return erro(`O gasto foi de ${R(o.v)}. Não pode voltar mais que isso.`); }
  const rep = $('grep')?.value;
  if (rep) { const r = { tp: m.tp, t: m.t, v: m.v, c: m.c, s: m.s, con: m.con, car: m.car, fr: rep, de: m.ve || m.d, dia: +(m.ve || m.d).slice(8) }, rid = por('rec', '', r); if (m.pg || m.car) por('mov', 'r_' + F.chave({ ...r, id: rid }, r.de), { ...m, rec: rid }); }
  else por('mov', id, m);
  fim();
}
export function anota(txt) {
  const con = primeira(); let t = txt, n = 1, car = '';
  const p = t.match(/(?:em\s+)?(\d{1,2})\s*(?:x|vezes)(?![\wà-ú])/i); if (p && +p[1] > 1) { n = +p[1]; t = t.replace(p[0], ' '); }
  const K = cartoes(), k = K.find(c => t.toLowerCase().includes(c.t.toLowerCase())) || (n > 1 || /cart[ãa]o|crédito/i.test(t) ? K[0] : null); if (k) { car = k.id; t = t.replace(new RegExp(`\\s*(no|na|com|pelo)?\\s*(cart[ãa]o|crédito)?\\s*(do|da|de)?\\s*(${k.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})?\\s*$`, 'i'), ''); }
  const g = lerGasto(t); if (!g) return U.abre('Faltou o valor', `<p>Diga assim: "12 no café", "recebi 200 da Ana" ou "300 no tênis em 3x".</p>${li(bt('Certo', 'data-sai'))}`);
  const tp = g.in ? 'rec' : 'des', [c, s] = F.adivinha(E(), g.t, tp); formMov({ tp, t: g.t, v: g.v, d: g.d, pg: g.d, c, s, ...(car && !g.in ? { car, n } : { con }) });
}
// ---------- confirmar o que estava previsto ----------
// O que forma o "vai entrar" e o "vai sair" da frente, item por item.
function lista(k) { const e = k === 'e', m = H().slice(0, 7), P = F.pendentes(E(), F.dm(m, 31), H()).filter(x => e ? x.sn > 0 && x.d >= m + '-01' : x.sn < 0), t = P.reduce((a, x) => a + x.v, 0); U.abre(e ? 'Ainda vai entrar' : 'Ainda vai sair', `<p>${P.length ? `${R(t)} até o dia ${F.ult(m)}.` : 'Nada marcado até o fim do mês.'}</p><div style="margin-top:16px">${P.map(x => `<button class="ln" data-g="ev" data-i="${esc(x.id)}"><span>${esc(x.t)}<em>${x.at ? `<strong>Atrasado, era ${dt(x.d)}</strong>` : x.sd ? 'Dia a marcar' : dt(x.d)}</em></span><b>${x.ab && !x.v ? 'falta o valor' : R(x.v)}</b></button>`).join('')}</div>${e ? '<p class="no" style="margin-top:16px">O dinheiro da pizzaria entra quando você anota.</p>' : ''}${li(bt('Certo', 'data-sai'))}`); }
export function evento(id) { const e = F.pendentes(E(), F.dm(F.addM(H().slice(0, 7), 24), 31), H()).find(x => x.id === id); if (!e) return; f = e; primeira();
  const hoje = H(), rec = e.sn > 0, m = e.tipo === 'mov' ? E().mov[e.id] : null, tra = m?.tp === 'tra';
  U.abre(e.t, `<p>${e.sd ? `O dia em ${mesN(e.k.slice(-7))} ainda não foi marcado.` : `${e.at ? 'Era para' : 'Previsto para'} ${dt(e.d).toLowerCase()}.`}</p>${campo('ev', e.tipo === 'fat' ? 'Quanto vai pagar' : e.ab ? 'Quanto veio' : 'Valor', e.ab ? '' : din(e.v), '0,00', DEC)}${e.tipo === 'div' ? campo('eju', 'Quanto disso são juros', din(e.ju), '0,00', DEC) : ''}${campo('ed', rec ? 'Caiu em' : 'Pago em', hoje, '', `type="date" max="${hoje}"`)}${tra ? '' : sel('ec', rec ? 'Caiu onde' : 'Paguei com', opCon(0, e), 'con:' + (E().con[e.con] && !E().con[e.con].del ? e.con : contas()[0].id))}${ERRO}${li(bt(rec ? 'Recebi' : tra ? 'Transferi' : 'Paguei', 'data-g="confirma"') + (e.tipo === 'fat' ? lk('Ver a fatura', `data-g="pag" data-i="cartao" data-k="${esc(e.car)}|${e.f}"`) : e.tipo === 'rec' ? (E().rec[e.rec].va ? lk('Ainda não paguei, só guardar o valor'.replace('paguei', rec ? 'recebi' : 'paguei'), 'data-g="sovalor"') : '') + (E().rec[e.rec].dv ? lk(e.sd ? 'Marcar o dia' : 'Mudar o dia', 'data-g="evd"') : '') + lk('Pular só esta vez', 'data-g="pula"') + lk('Mudar', `data-g="frec" data-i="${esc(e.rec)}"`) : e.tipo === 'mov' ? lk('Mudar', `data-g="ver" data-i="${esc(e.id)}"`) : lk('Ver a dívida', `data-g="pag" data-i="divida" data-k="${esc(e.div)}"`)))}`); }
function confirma() {
  const e = f, v = val('ev'), pg = $('ed').value, con = $('ec') ? $('ec').value.slice(4) : E().mov[e.id].con; let m, id = e.id;
  if (e.tipo === 'mov') m = { ...E().mov[e.id], v, pg, con };
  else if (e.tipo === 'rec') { const r = E().rec[e.rec]; m = { tp: r.tp, t: r.t, v, d: e.d, ve: e.d, pg, con, c: r.c || '', s: r.s || '', rec: e.rec }; }
  else if (e.tipo === 'div') { const ju = val('eju'); m = { tp: 'amo', t: e.t, v, ju, pr: v - ju, d: e.d, ve: e.d, pg, con, div: e.div, dv: E().div[e.div].ac || 0 }; if (m.pr > F.restante(E(), F.um(E(), 'div', e.div))) return erro('Passa do que falta pagar nessa dívida.'); }
  else return pagaFatura(e.car, e.f, v, pg, con);
  const x = F.confere(E(), m, H()); if (x) return erro(x); por('mov', id, m); fim();
}
// Pagar a fatura é só dinheiro saindo da conta: as compras já foram contadas quando aconteceram.
function pagaFatura(car, fm, v, pg, con) {
  const k = F.um(E(), 'car', car), q = F.fatura(E(), k, fm, H()), m = { tp: 'fat', t: 'Fatura ' + k.t, v, d: pg, pg, con, car, fm }, x = F.confere(E(), m, H()); if (x) return erro(x);
  if (v > q.falta) return erro(`Falta pagar ${R(q.falta)} nesta fatura.`);
  for (const i of q.it) if (i.prev && i.v > 0 && i.d <= pg) { const r = E().rec[i.rec]; por('mov', 'r_' + i.k, { tp: 'des', t: r.t, v: i.v, d: i.d, pg: '', car, con: '', c: r.c || '', s: r.s || '', rec: i.rec, n: 1 }); } // a fatura é a prova de que a assinatura foi cobrada
  por('mov', `f_${car}_${fm}_${Object.keys(E().mov).filter(i => i.startsWith(`f_${car}_${fm}_`)).length}`, m); fim();
}
const SAL = ['renda', 'renda2'], salarios = () => SAL.map(i => F.um(E(), 'rec', i)).filter(r => r && (!r.ate || r.ate >= H()));
export const QUANDO = [['u5', '5º dia útil'], ...Array.from({ length: 30 }, (_, i) => [String(i + 1), 'Dia ' + (i + 1)]), ['31', 'Último dia do mês']];
export const NAOSEI = '<option value="">Ainda não sei</option>';
export const quando = r => r.du ? 'u' + r.du : String(r.dia), lerQuando = v => v[0] === 'u' ? { du: +v.slice(1), dia: 7 } : { du: 0, dia: +v };
const renda = () => { const [a, b] = SAL.map(i => F.um(E(), 'rec', i)); U.abre('Salário', `<p class="no">O que cai na sua conta, já com os descontos. Se varia, coloque o mais fraco.</p><p class="rt"><strong>Primeiro pagamento</strong></p><div class="dd">${campo('rv', 'Quanto', din(a?.v), '0,00', DEC)}${sel('rd', 'Quando cai', QUANDO, a ? quando(a) : 'u5')}</div><p class="rt"><strong>Segundo pagamento (se tiver)</strong></p><div class="dd">${campo('rv2', 'Quanto', din(b?.v), '0,00', DEC)}${sel('rd2', 'Quando cai', QUANDO, b ? quando(b) : '20')}</div>${contas().length > 1 ? sel('rc', 'Cai em qual conta', opCon(0), 'con:' + (a?.con || contas()[0].id)) : ''}${ERRO}${li(bt('Guardar', 'data-g="salvarenda"') + lk('Agora não', 'data-sai'))}`); };
const saldo = () => { const c = contas()[0]; const s0 = c && !c.nova ? F.saldo(E(), c) : 0; U.abre('Saldo de hoje', `<p class="no">O valor que aparece agora no seu banco.</p>${campo('sv', 'Quanto', c && !c.nova ? din(Math.abs(s0)) || '0,00' : '', '0,00', DEC)}${chips('ss', [['1', 'Tenho'], ['-1', 'Está negativo']], s0 < 0 ? '-1' : '1')}${campo('sn', 'Qual banco (se quiser)', c && c.t !== 'Minha conta' ? c.t : '', 'Nubank')}${ERRO}${li(bt('Guardar', 'data-g="salvasaldo"'))}`); $('sv').focus(); };

export async function foto(file, reduzir) { // comprovante guardado junto do lançamento
  const b = $('gan'); if (b) { b.disabled = true; b.textContent = 'Guardando...'; } const n = 'c-' + Date.now().toString(36);
  try { await N.guardarFoto(n, await reduzir(file, 1080, .8)); anexo = n; if ($('gan')) $('gan').textContent = 'Comprovante junto'; } catch { if ($('gan')) { $('gan').textContent = 'Juntar comprovante'; erro('A foto não foi guardada. Confira a internet.'); } }
  if ($('gan')) $('gan').disabled = false;
}
export async function recibo(file) {
  U.abre('Lendo o comprovante', '<p id="lp" role="status">Na primeira vez demora um pouco mais.</p><p class="no">A leitura é feita no seu aparelho. A foto não é enviada nem guardada.</p>');
  try { const g = lerRecibo(await lerImagem(file, n => { if ($('lp')) $('lp').textContent = `Lendo: ${n}%`; })); if (!$('dlg').open) return; const [c, s] = F.adivinha(E(), g.t); formMov({ tp: 'des', t: g.t, v: g.v, d: g.d, pg: g.d, c, s, con: primeira() }); if (!g.v) erro('Não achei o valor. Coloque você.'); }
  catch { if ($('dlg').open) U.abre('Não consegui ler', `<p>Tente um print mais nítido, ou escreva o gasto.</p>${li(bt('Certo', 'data-sai'))}`); }
}
// Campos que aparecem conforme a escolha.
export function muda(t) { if (t.dataset.muda !== 'gcon') return; const car = t.value.startsWith('car:'); for (const i of ['gparc', 'gpi_']) if ($(i)) $(i).hidden = !car; if ($('gpago')) $('gpago').hidden = car; }
// Devolve falso quando o toque é das outras telas.
export function toque(D, b) {
  const a = D.g;
  if (a === 'chip') { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.parentElement.id === 'xdv') { const v = D.i === '1', s = $('xd'); $('xdn').hidden = !v; if (s) { const y = s.value; s.parentElement.firstChild.data = v ? s.dataset.m : 'Quando'; s.querySelector('option[value=""]')?.remove(); if (v) s.insertAdjacentHTML('afterbegin', NAOSEI); s.value = y || s.dataset.v; } } if (b.parentElement.id === 'xva') $('xv').parentElement.firstChild.data = D.i === '1' ? 'Mais ou menos quanto (se souber)' : 'Valor'; if (b.parentElement.id === 'gtp') { const m = lerForm(); const [c, s] = m.tp === 'tra' ? ['', ''] : F.adivinha(E(), m.t, m.tp); formMov({ ...m, c, s, car: '', con: m.con || contas()[0].id, pg: m.pg || m.d, n: 1, t: ['Gasto', 'Entrada', 'Transferência'].includes(m.t) ? '' : m.t }); } }
  else if (a === 'salva') salva();
  else if (a === 'ver') { const m = E().mov[D.i]; if (m && !m.del) formMov({ ...m, ...F.deBanco(m) }, D.i); }
  else if (a === 'ev') evento(D.i);
  else if (a === 'evc') { const r = E().rec[D.k]; f = { ...r, k: D.i, rid: D.k }; const it = F.itens(E(), F.um(E(), 'car', r.car), F.dm(F.addM(H().slice(0, 7), 13), 31)).find(x => x.k === D.i), d = it?.d; if (!d) return true; f.d = d; U.abre(r.t, `<p>${d > H() ? 'Prevista para' : 'Cobrança de'} ${dt(d).toLowerCase()}, no cartão ${esc(E().car[r.car].t)}.</p>${campo('ev', 'Valor', it.ab ? '' : din(it.v), '0,00', DEC)}${ERRO}${li((d <= H() ? bt('Foi cobrada', 'data-g="cobrada"') : '') + (r.va ? lk('Só guardar o valor', 'data-g="sovalor"') : '') + (r.dv ? lk('Mudar o dia', 'data-g="evd"') : '') + lk('Pular só esta vez', 'data-g="pula"') + lk('Mudar', `data-g="frec" data-i="${esc(D.k)}"`))}`); }
  else if (a === 'cobrada') { const m = { tp: 'des', t: f.t, v: val('ev'), d: f.d, pg: '', con: '', car: f.car, c: f.c || '', s: f.s || '', rec: f.rid, n: 1 }, x = F.confere(E(), m, H()); if (x) return erro(x), true; por('mov', 'r_' + f.k, m); fim(); }
  else if (a === 'confirma') confirma();
  else if (a === 'sovalor') { const v = val('ev'), i = f.rid || f.rec; if (v <= 0) return erro('Coloque o valor.'), true; por('rec', i, { vv: { ...E().rec[i].vv, [f.k]: v } }); fim(); }
  else if (a === 'evd') qualDia(f);
  else if (a === 'guardadia' || a === 'semdia') { const i = f.rid || f.rec, m = f.k.slice(-7), dd = { ...E().rec[i].dd }; if (a === 'semdia') { delete dd[f.k]; por('rec', i, { dd, nao: mais(5) }); return fim(), true; } const d = $('qdia').value; if (!F.dataOk(d) || d.slice(0, 7) !== m) return erro(`Escolha um dia de ${mesN(m)}.`), true; dd[f.k] = d; por('rec', i, { dd, nao: '' }); fim(); }
  else if (a === 'pula') { const i = f.rec || f.rid; por('rec', i, { pu: { ...E().rec[i].pu, [f.k]: 1 } }); fim(); }
  else if (a === 'apagamov') { const m = E().mov[D.i], ligado = Object.values(E().mov).some(x => !x.del && x.ref === D.i); U.abre('Apagar?', `<p>${esc(m.t || NOMES[m.tp])}, ${R(m.v)}. ${m.rec ? 'Ele volta a aparecer como previsto.' : 'Os saldos se acertam sozinhos.'}${ligado ? ' O estorno ligado a ele também sai.' : ''}</p>${li(bt('Apagar', `data-g="apagasim" data-i="${esc(D.i)}"`) + lk('Deixar como está', 'data-sai'))}`); }
  else if (a === 'apagasim') { for (const [i, x] of Object.entries(E().mov)) if (!x.del && x.ref === D.i) tirar('mov', i); tirar('mov', D.i); fim(); }
  else if (a === 'estorna') { const m = E().mov[D.i]; const ja = F.L(E(), 'mov').filter(x => x.ref === D.i).reduce((s, x) => s + x.v, 0); if (ja >= m.v) return U.abre('Já voltou tudo', `<p>Esse gasto já foi estornado por inteiro.</p>${li(bt('Certo', 'data-sai'))}`), true; formMov({ tp: 'est', t: m.t, v: m.v - ja, d: H(), pg: H(), con: m.con || '', car: m.car || '', c: m.c, s: m.s, ref: D.i }, '', 'O dinheiro voltou'); }
  else if (a === 'gastei' || a === 'recebi') { const g = a === 'gastei'; formMov({ tp: g ? 'des' : 'rec', t: '', v: 0, d: H(), pg: H(), con: primeira(), c: '', s: '' }, '', g ? 'Gastei' : 'Recebi'); $('gv').focus(); }
  else if (a === 'lista') lista(D.k);
  else if (a === 'renda') renda();
  else if (a === 'salvarenda') {
    const v = [val('rv'), val('rv2')], W = [$('rd').value, $('rd2').value]; if (v[0] <= 0) return erro('Coloque quanto cai no primeiro pagamento.'), true; if (v[1] < 0) return erro('Confira o segundo pagamento.'), true;
    const con = $('rc') ? $('rc').value.slice(4) : primeira();
    SAL.forEach((id, i) => { const x = F.um(E(), 'rec', id); if (v[i] > 0) por('rec', id, { tp: 'rec', t: i ? 'Salário, segundo pagamento' : 'Salário', v: v[i], c: x?.c || 'sal', s: '', fr: 'mes', ...lerQuando(W[i]), de: x ? x.de : H(), con, car: '', ate: '' }); else if (x) { if (L('mov').some(m => m.rec === id)) por('rec', id, { ate: mais(-1) }); else tirar('rec', id); } });
    fim();
  }
  else if (a === 'saldo') saldo();
  else if (a === 'salvasaldo') { if (!$('sv').value.trim()) return erro('Coloque o saldo. Se não tem nada, escreva 0.'), true; const v = Math.abs(val('sv')) * +marcado('ss'), id = primeira(), c = F.um(E(), 'con', id); por('con', id, { t: $('sn').value.trim() || c.t, si: (c.si || 0) + v - F.saldo(E(), c), nova: 0 }); fim(); if (!L('rec').some(x => x.tp === 'rec')) renda(); }
  else if (a === 'posso') { if (!F.L(E(), 'rec').some(x => x.tp === 'rec') && !contas().some(c => !c.nova)) return saldo(), true; U.abre('Posso gastar?', `${campo('qv', 'Quanto custa', '', '0,00', DEC)}${ERRO}<div id="qr" aria-live="polite"></div>${li(bt('Responder', 'data-g="responde"'))}`); $('qv').focus(); }
  else if (a === 'responde') { const v = val('qv'); if (v <= 0) return erro('Coloque o valor.'), true; erro(''); const [t, p] = posso(v, F.resumo(E(), H())); $('qr').innerHTML = `<p class="r">${t}</p><p>${p}</p>`; $('qv').blur(); }
  else if (a === 'recibo') $('rec').click();
  else if (a === 'anexo') $('arqc').click();
  else if (a === 'veranexo') { const n = anexo; U.abre('Comprovante', '<p>Abrindo...</p>'); N.carregar(n).then(() => U.abre('Comprovante', N.foto(n) ? `<img class="gf" src="${N.foto(n)}" alt="">${li(bt('Fechar', 'data-sai'))}` : `<p>Não consegui abrir agora. Confira a internet.</p>${li(bt('Certo', 'data-sai'))}`)); }
  else if (a === 'nada') ; else return false;
  return true;
}
