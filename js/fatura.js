// Transforma as linhas lidas de um print de fatura em compras. Não grava nada: ela confere antes.
import { mais } from './datas.js?v=9';
import * as F from './fin.js?v=9';
const ME = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], pad = n => String(n).padStart(2, '0');
const DT = /^\W{0,3}(?:(?:dom|seg|ter|qua|qui|sex|s[áa]b)[a-zç-]*[.,]?\s+)?(\d{1,2})\s*(?:de\s+|[\/. -]\s*)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s*(?:de|\/|,)?\s*(20\d{2}))?(?![a-zà-ú])/i, DN = /^\W{0,3}(\d{1,2})\/(\d{1,2})(?:\/(20\d{2}|\d{2}))?(?!\d)/;
const VL = /([-+−–]\s*)?(?:R\s?[$S5]?\s*)?([-+−–]\s*)?(\d{1,3}(?:\.\s?\d{3})+|\d+)\s?,\s?(\d{2})(?!\d)/g;
const PC = /(?:parc(?:ela)?\.?\s*|\(|\s|^)(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})(?!\d)\)?/i;
const PAGO = /pagamento\s+(recebid|efetuad|realizad|de fatura|da fatura|fatura|on|em)|pagamento$|pgto\.? (fatura|recebid)|pagamento de boleto/i, TOTAL = /\btotal\b|valor da fatura|fatura (atual|aberta|fechada)|^\W*fatura de [a-zç]+\W*(\d{4})?\W*(R|\d|$)/i;
const FORA = /\btotal\b|\bsaldo\b|limite|venc(e|imento)|fecha(mento|da|\s)|\bfatura\b|melhor dia|pagamento m[ií]nimo|dispon[ií]vel|parcelar|pr[óo]ximas|valor (total|da)|cart[ãa]o (final|virtual|f[ií]sico)|^\W*\d{1,2}:\d{2}/i, VOLTA = /estorno|reembolso|cancelad|devolu|cr[ée]dito de|cashback/i;
const limpa = t => {
  const p = t.replace(/\bR\s?[$S5]?\s*$/, '').replace(/[|©®»«°•*_~=]+/g, ' ').trim().split(/\s+/); while (p.length > 1 && (!/[\wà-ú]/i.test(p[0]) || /^[a-zà-ú]$/i.test(p[0]) || /^\W*\w\W+$/.test(p[0]))) p.shift(); // sobras do desenho que fica antes do nome
  t = p.join(' ').replace(/^[^\wà-úÀ-Ú]+/, '').replace(/[\s,.:;>()-]+$/, '').slice(0, 50); return t === t.toUpperCase() && /[A-ZÀ-Ú]{3}/.test(t) ? t.toLowerCase().replace(/(^|[\s/.-])([a-zà-ú])/g, (m, a, b) => a + b.toUpperCase()) : t; };
const letras = t => (t.match(/[a-zà-ú]/gi) || []).length;
// O ano não vem escrito em muitos bancos: vale o mais recente que não passa do fechamento.
function ano(d, m, a, fim) { if (m < 1 || m > 12 || d < 1 || d > 31) return ''; const ok = y => { const k = `${y}-${pad(m)}-${pad(d)}`; return F.dataOk(k) ? k : ''; }; if (a) return ok(a.length === 2 ? '20' + a : a); const y = +fim.slice(0, 4); for (const t of [y, y - 1]) { const k = ok(t); if (k && k <= fim) return k; } return ''; }
function dataDe(l, fim, hoje) { let m; if ((m = l.match(DT))) return [ano(+m[1], ME.indexOf(m[2].toLowerCase()) + 1, m[3], fim), l.slice(m[0].length)]; if ((m = l.match(DN))) return [ano(+m[1], +m[2], m[3], fim), l.slice(m[0].length)]; if ((m = l.match(/^\W{0,3}(hoje|ontem)(?![a-zà-ú])/i))) return [/hoje/i.test(m[1]) ? hoje : mais(-1, hoje), l.slice(m[0].length)]; return ['', l]; }
const valorDe = l => { const a = [...l.matchAll(VL)]; if (!a.length) return null; const m = a[a.length - 1]; return { v: +m[3].replace(/\D/g, '') * 100 + +m[4], sn: /\+/.test(m[1] || m[2] || '') ? 1 : /[-−–]/.test(m[1] || m[2] || '') ? -1 : 0, antes: l.slice(0, m.index), i: m.index }; };

// Uma página por print. Entende "nome e valor na mesma linha", "valor embaixo do nome", data em cima do grupo ou embaixo da compra.
function pagina(L, fim, hoje) {
  const P = []; let total = 0, pagos = 0, esperaTotal = 0;
  for (const bruta of L) {
    const l = bruta.trim(); if (!l) continue; const [d, resto] = dataDe(l, fim, hoje), x = valorDe(resto), txt = x ? x.antes : resto;
    if (PAGO.test(resto)) { if (x) pagos++; P.push({ k: 'pago', x }); continue; }
    if (TOTAL.test(resto)) { if (x) total ||= x.v; else esperaTotal = 1; P.push({ k: 'nada' }); continue; }
    if (esperaTotal && x && letras(txt) < 3) { total ||= x.v; esperaTotal = 0; continue; } esperaTotal = 0;
    if (FORA.test(resto)) { P.push({ k: 'nada' }); continue; }
    if (d && !x && letras(limpa(resto)) < 3) { P.push({ k: 'data', d }); continue; }
    if (d && (!x) && /^\W*(dom|seg|ter|qua|qui|sex|s[áa]b)/i.test(resto)) { P.push({ k: 'data', d }); continue; }
    const pc = txt.match(PC), par = pc && +pc[2] >= 2 && +pc[2] <= 99 && +pc[1] >= 1 && +pc[1] <= +pc[2] ? [+pc[1], +pc[2]] : null, t = limpa(par ? txt.replace(pc[0], ' ').replace(/\bparc(ela)?s?\b\.?/gi, ' ') : txt);
    P.push({ k: 'linha', d, x, par, t: letras(t) >= 2 ? t : '' });
  }
  const E = P.filter(p => p.k === 'linha' && p.x), iD = P.map((p, i) => p.k === 'data' ? i : -1).filter(i => i >= 0), ant = i => { for (let j = i - 1; j >= 0; j--) if (P[j].k === 'data' || P[j].x) return P[j]; return null; };
  const depois = iD.length > 1 && iD.length >= E.length - 1 && iD.every(i => ant(i)?.x); // cada data vem logo abaixo da compra dela
  const o = []; let dia = '', nome = '', par = null, ult = null, pg = 0;
  for (const p of P) {
    if (p.k === 'data') { if (depois && ult) ult.d = p.d; else { dia = p.d; ult = null; } nome = ''; par = null; continue; }
    if (p.k === 'nada') { nome = ''; par = null; ult = null; pg = 0; continue; }
    if (p.k === 'pago') { nome = ''; par = null; ult = null; pg = p.x ? 0 : 1; continue; }
    if (!p.x) { if (p.par && ult && !p.t) ult.par ||= p.par; else if (p.par) { par = p.par; if (ult && !ult.par && letras(p.t) < 12) { ult.par = p.par; par = null; } } if (p.d && !depois) dia = p.d; if (p.t && !nome) nome = p.t; continue; }
    if (pg && !p.t) { pagos++; pg = 0; continue; } pg = 0; // o valor do pagamento veio na linha de baixo
    if (!p.x.v) continue;
    ult = { t: p.t || nome || 'Compra', v: p.x.v, sn: p.x.sn, d: p.d || dia, par: p.par || (p.t ? null : par) }; if (p.d) dia = p.d; o.push(ult); nome = ''; par = null;
  }
  return { o, total, pagos };
}
const norma = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const parecido = (a, b) => { a = norma(a); b = norma(b); if (!a || !b) return false; const n = Math.min(5, a.length, b.length); return a.includes(b.slice(0, n)) || b.includes(a.slice(0, n)); };
// O dia precisa cair dentro da fatura que ela abriu; o dia original fica na observação quando muda.
export function naFatura(k, f, d, hoje) {
  const fe = F.fechaEm(k, f), ini = F.fechaEm(k, F.addM(f, -1)), lim = mais(-1, fe), cabe = x => x && F.dataOk(x) && F.faturaDe(k, x) === f; if (cabe(d) && d <= hoje) return d;
  const dd = d ? +d.slice(8) : 0; for (const m of [F.mesDe(ini), F.mesDe(fe)]) { const x = dd && F.dm(m, dd); if (cabe(x) && x <= hoje) return x; }
  return lim < hoje ? lim : hoje >= ini ? hoje : ini;
}
export function lerFatura(pags, S, k, f, hoje) {
  const fim = mais(-1, F.fechaEm(k, f)), R = pags.map(L => pagina(L, fim > hoje && F.fechaEm(k, f) > hoje ? hoje : fim, hoje)), todos = [];
  // Prints seguidos repetem linhas: de cada compra igual, vale a quantidade do print em que ela mais aparece.
  const vistos = {}; for (const r of R) { const aqui = {}; for (const x of r.o) { const c = [norma(x.t).slice(0, 10), x.v, x.par?.join('/') || '', x.sn].join('|'); aqui[c] = (aqui[c] || 0) + 1; if (aqui[c] > (vistos[c] || 0)) { vistos[c] = aqui[c]; todos.push(x); } else { const y = todos.filter(z => z.c === c)[aqui[c] - 1]; if (y && !y.d && x.d) y.d = x.d; } x.c = c; } }
  const menos = todos.filter(x => x.sn < 0).length > todos.length / 2, usados = new Set(), I = F.itens(S, k, F.dm(f, 31)).filter(x => x.f === f);
  const itens = todos.map(x => {
    const est = VOLTA.test(x.t) || (menos ? x.sn > 0 : x.sn !== 0), [i, n] = est ? [1, 1] : x.par || [1, 1], d = naFatura(k, f, x.d, hoje), base = { t: x.t, v: x.v, d, orig: x.d && x.d !== d ? x.d : '', semdia: !x.d, i, n, est, ja: false, sim: true, rec: '' };
    const q = I.findIndex((y, j) => !usados.has(j) && !!y.est === est && (y.prev ? parecido(y.t, x.t) && Math.abs(y.v - x.v) <= y.v * .3 : Math.abs(y.v) === x.v && (y.n || 1) === n && (n === 1 || y.i === i) && (parecido(y.t, x.t) || (x.d && Math.abs(new Date(y.d) - new Date(x.d)) <= 2592e5))));
    if (q >= 0) { usados.add(q); if (I[q].prev) Object.assign(base, { rec: I[q].rec, k: I[q].k }); else Object.assign(base, { ja: true, sim: false }); }
    const J = /\b(iof|juros|multa|encargo|anuidade|tarifa)\b/i.test(x.t), r = base.rec && F.um(S, 'rec', base.rec); [base.c, base.s] = r ? [r.c || '', r.s || ''] : J ? ['obr', 'obr0'] : F.adivinha(S, x.t); return base;
  });
  return { itens, total: R.reduce((a, r) => a || r.total, 0), pagos: R.reduce((a, r) => Math.max(a, r.pagos), 0) };
}
// A compra parcelada entra inteira, a partir da parcela deste print: as próximas faturas já ficam marcadas.
export const paraMov = (x, car) => ({ tp: x.est ? 'est' : 'des', t: x.t, v: x.est ? x.v : x.v * x.n, d: x.d, pg: '', con: '', car, c: x.c || '', s: x.s || '', n: x.n, pi: x.i, obs: x.orig ? `Comprado em ${x.orig.split('-').reverse().join('/')}` : '', fp: '', pri: '', comp: '' });
