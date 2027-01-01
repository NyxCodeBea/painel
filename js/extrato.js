// Lê o extrato do banco em CSV e compara com o que já está anotado. Não grava nada: ela confere antes.
import { key, mais } from './datas.js?v=17';
import * as F from './fin.js?v=17';
import { parecido } from './fatura.js?v=17';
const pad = n => String(n).padStart(2, '0'), cru = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
// ---------- abrir o arquivo ----------
// Banco costuma gravar em dois jeitos de acento. Devolve '' quando é PDF ou Excel.
export function texto(buf) {
  const b = new Uint8Array(buf), h = String.fromCharCode(...b.slice(0, 5)); if (h.startsWith('%PDF') || h.startsWith('PK\x03\x04') || (b[0] === 0xD0 && b[1] === 0xCF)) return '';
  if ((b[0] === 0xFF && b[1] === 0xFE) || (b[0] === 0xFE && b[1] === 0xFF)) return new TextDecoder(b[0] === 0xFF ? 'utf-16le' : 'utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}
function tabela(t, s) { // respeita aspas
  const L = []; let c = '', l = [], q = false; t = t.replace(/^\ufeff/, '');
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += x; i++; } else q = false; } else c += x; } else if (x === '"' && !c.trim()) { q = true; c = ''; } else if (x === s) { l.push(c.trim()); c = ''; } else if (x === '\n' || x === '\r') { if (c || l.length) { l.push(c.trim()); L.push(l); } l = []; c = ''; } else c += x; }
  if (c || l.length) { l.push(c.trim()); L.push(l); } return L;
}
// "1.234,56-", "-1234.56", "R$ 12,50 D", "(12,50)"
export function dinheiro(s) {
  s = String(s ?? '').replace(/[\s\u00a0]/g, '').replace(/−|–/g, '-').replace(/R\$/i, ''); const m = s.match(/^([-+(]?)(\d[\d.,]*)([-+)]|[CD])?$/i); if (!m) return null;
  let n = m[2], p = Math.max(n.lastIndexOf(','), n.lastIndexOf('.')), cent = 0; if (p >= 0 && n.length - p - 1 <= 2) { cent = +n.slice(p + 1).padEnd(2, '0'); n = n.slice(0, p); }
  const v = +n.replace(/\D/g, '') * 100 + cent; return m[1] === '-' || m[1] === '(' || m[3] === '-' || /d/i.test(m[3] || '') ? -v : v;
}
function dia(s, hoje) {
  let m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/), d = ''; if (m) d = m[0];
  else if ((m = String(s || '').match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}|\d{2}))?(?!\d)/))) { const a = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : hoje.slice(0, 4); d = `${a}-${pad(m[2])}-${pad(m[1])}`; if (!m[3] && d > mais(7, hoje)) d = `${a - 1}${d.slice(4)}`; }
  return F.dataOk(d) ? d : '';
}
const COL = { data: /^(data|dt)\b/, txt: /^(descri|histor|lancamento|movimenta|detalhe|estabelec|titulo)/, cre: /^(credito|entrada)/, deb: /^(debito|saida)/, val: /^(valor|quantia|montante|movimento)/, sal: /^saldo/, doc: /^(doc|n[o.º° ]|num)/ };
function colunas(L, hoje) {
  for (let i = 0; i < Math.min(L.length, 40); i++) { const c = {}; L[i].forEach((t, j) => { const n = cru(t); for (const k in COL) if (c[k] == null && COL[k].test(n)) { c[k] = j; break; } }); if (c.data != null && c.txt != null && (c.val != null || c.cre != null || c.deb != null)) return { c, de: i + 1 }; }
  const A = L.filter(l => l.length > 2 && l.some(t => dia(t, hoje))); if (!A.length) return null; // sem cabeçalho: descobre pelo conteúdo
  const n = Math.max(...A.map(l => l.length)), parte = (j, f) => A.filter(l => f(l[j])).length / A.length, c = {}, D = []; for (let j = 0; j < n; j++) if (c.data == null && parte(j, t => dia(t, hoje)) > .8) c.data = j; else if (parte(j, t => dinheiro(t) != null && /[,.]\d{2}\D*$/.test(t)) > .6) D.push(j);
  let m = 3; for (let j = 0; j < n; j++) if (j !== c.data && !D.includes(j)) { const x = A.reduce((a, l) => a + (String(l[j] || '').match(/[a-zà-ú]/gi) || []).length, 0) / A.length; if (x > m) { m = x; c.txt = j; } }
  if (c.data == null || c.txt == null || !D.length) return null; c.val = D[0]; if (D[1] != null) c.sal = D[1]; return { c, de: 0 };
}
const SALDO = /^s ?a ?l ?d ?o\b(?!.*(utiliz|devedor.*juros))/, TIRA = /^(compra (no |com |de )?(cartao|debito)( de\b)?( deb(ito)?)?( (mc|visa|elo|master(card)?|maestro|electron))?|debito (visa|mastercard|elo|automatico)|deb(ito)? aut(om(atico)?)?|pix (enviado|recebido|qr ?code|transf\w*|devolvido|pagamento)( (para|de))?|pagamento (de )?(boleto|titulo|conta)s?( outros bancos)?|pagto (de )?(boleto|titulo)s?|transferencia (enviada|recebida|pix|ted)?( (para|de))?|ted (enviad|recebid)[ao]?|ted|saque)(?![a-z])\s*[-:]?\s*/;
// "PIX ENVIADO MARIA DA SILVA" vira "Maria da Silva"; quando só sobra o tipo, fica o tipo.
export function nome(t) {
  let s = t.replace(/\s+/g, ' ').trim(); const n = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), m = n.toLowerCase().match(TIRA); if (m && n.length === s.length) s = s.slice(m[0].length);
  s = s.replace(/^\W*\d{1,2}\/\d{1,2}(\/\d{2,4})?(\s+\d{1,2}:\d{2})?\s*/, '').replace(/^[\d.\-/*x]{6,}\s+/i, '').replace(/\s+\d{1,2}\/\d{1,2}(\s+\d{1,2}:\d{2})?$/, '').replace(/^\W+|[\s\-:;,.]+$/g, ''); if ((s.match(/[a-zà-ú]/gi) || []).length < 3) s = t.trim();
  if (s === s.toUpperCase()) s = s.toLowerCase().replace(/(^|[\s/.-])([a-zà-ú])/g, (x, a, b) => a + b.toUpperCase()).replace(/ (D[aeo]s?|E|No|Na|Em|Para) /g, x => x.toLowerCase()).replace(/\b(Iof|Pix|Ted|Cdb)\b/g, x => x.toUpperCase()); return s.slice(0, 60);
}
export function ler(t, hoje = key()) {
  const op = [';', '\t', ','].map(s => tabela(t, s)).map(L => ({ L, k: colunas(L, hoje) })).filter(x => x.k).map(x => ({ ...x, n: x.L.filter(l => dia(l[x.k.c.data], hoje)).length })).sort((a, b) => b.n - a.n)[0]; if (!op) return null;
  const { c, de } = op.k, o = []; let saldoDia = [], ordem = 0, ruim = 0;
  for (const l of op.L.slice(de)) {
    const d = dia(l[c.data], hoje), x = l[c.txt] || '', sal = c.sal != null ? dinheiro(l[c.sal]) : null; if (!d) continue;
    let v = c.val != null ? dinheiro(l[c.val]) : null; if (c.val == null || v == null) { const e = c.cre != null ? dinheiro(l[c.cre]) : null, s = c.deb != null ? dinheiro(l[c.deb]) : null; if (e || s) v = e ? Math.abs(e) : -Math.abs(s); }
    if (SALDO.test(cru(x))) { const s = sal ?? v; if (s != null && !/anterior|inicial|bloque|aplic/.test(cru(x))) saldoDia.push({ d, s }); continue; }
    if (v == null) { if (x) ruim++; continue; } if (!v || d > hoje) continue;
    o.push({ d, x, v, doc: c.doc != null ? l[c.doc] || '' : '', sal });
  }
  if (!o.length) return { o, fim: '', saldo: null, ruim };
  // Sem nenhum valor negativo na coluna única, não dá para saber o que saiu: usa o saldo ou o texto.
  const cres = o[0].d < o[o.length - 1].d ? 1 : o[0].d > o[o.length - 1].d ? -1 : 0, bate = s => { let n = 0; for (let i = 1; i < o.length; i++) { const [a, b] = s > 0 ? [o[i - 1], o[i]] : [o[i], o[i - 1]]; if (a.sal != null && b.sal != null && a.sal + b.v === b.sal) n++; } return n; };
  ordem = bate(1) > bate(-1) ? 1 : bate(-1) > bate(1) ? -1 : cres || -1; if (ordem < 0) o.reverse();
  if (c.val != null && o.length > 2 && !o.some(x => x.v < 0)) for (let i = 0; i < o.length; i++) { const a = o[i - 1]?.sal, b = o[i].sal; if (a != null && b != null ? b < a : /enviad|compra|pagamento|tarifa|debito|saque|\biof\b|juros/.test(cru(o[i].x))) o[i].v = -o[i].v; }
  const fim = o.reduce((a, x) => x.d > a ? x.d : a, ''), u = o.filter(x => x.sal != null).pop(), sd = saldoDia.filter(x => x.d <= hoje).sort((a, b) => a.d < b.d ? -1 : 1).pop();
  const saldo = u && u.d === fim ? u.sal : sd && sd.d >= fim ? sd.s : null; return { o, fim, saldo, ruim };
}

// ---------- comparar ----------
function resumoDe(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
const SOZINHO = /contamax|(aplic|resgate|resg)\w* (automatic|aut\b|contamax|invest)|aplicacao (em )?(cdb|fundo|poupanca)|resgate (de )?(cdb|fundo|poupanca)/, CARTAO = /(fatura|pagamento|pagto|pgto|deb\w*)\b.*(fatura|cartao (de )?credito|cartao santander)|^fatura/;
const dist = (a, b) => Math.abs(new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5;
// con = a conta do extrato, ou vazio quando ela vai nascer agora.
export function comparar(r, S, con, hoje = key()) {
  const M = F.L(S, 'mov'), vistos = {}, usados = new Set(), meus = con ? M.filter(m => m.con === con || m.dst === con) : [], P = F.pendentes(S, mais(6, hoje), hoje).filter(p => p.sn), pu = new Set(), perto = (l, ok, d) => l.filter(ok).sort((a, b) => dist(d(a), d(b)) || 0)[0];
  const itens = r.o.map(x => { const b = [x.d, x.v, cru(x.x), x.doc].join('|'), n = vistos[b] = (vistos[b] || 0) + 1; return { ...x, xt: resumoDe(b + '|' + n), t: nome(x.x), n: cru(x.x), tp: x.v > 0 ? 'rec' : 'des', c: '', s: '', sim: true, ja: false, nota: '' }; });
  const feito = new Map(meus.filter(m => m.xt).map(m => [m.xt, m.id])); for (const x of itens) { if (feito.has(x.xt)) { usados.add(feito.get(x.xt)); x.ja = true; x.sim = false; } else if (con && S.mov[`x_${con}_${x.xt}`]?.del === 1) { x.sim = false; x.nota = 'Você já tinha apagado'; } }
  for (const x of itens) if (!x.ja && !x.nota) { // o que ela anotou à mão durante a semana
    const c = meus.filter(m => !m.xt && !usados.has(m.id) && F.efeito(m, con) === x.v && dist(m.pg, x.d) <= 3).sort((a, b) => dist(a.pg, x.d) - dist(b.pg, x.d))[0]; if (c) { usados.add(c.id); x.ja = true; x.sim = false; x.liga = c.id; }
  }
  for (const x of itens) if (!x.ja && !x.nota) {
    const sn = Math.sign(x.v), v = Math.abs(x.v), sal = sn > 0 && /salario|vencimento|provento|folha|remuneracao (de )?pag/.test(x.n), fatu = sn < 0 && CARTAO.test(x.n), K = F.L(S, 'car').filter(k => !k.arq);
    const p = P.filter(p => !pu.has(p.id) && p.sn === sn && dist(p.d, x.d) <= (sal || fatu ? 10 : 5) && (p.tipo === 'fat' ? fatu || p.v === v : p.v === v ? true : p.ab ? parecido(p.t, x.t) || (p.c && F.adivinha(S, x.t, x.tp).join() === [p.c, p.s || ''].join()) : p.tipo !== 'div' && Math.abs(p.v - v) <= p.v * .3 && (parecido(p.t, x.t) || (sal && p.c === 'sal')))).sort((a, b) => (b.v === v) - (a.v === v) || dist(a.d, x.d) - dist(b.d, x.d))[0];
    if (p) { pu.add(p.id); x.pend = p; x.t0 = x.t; if (p.tipo === 'fat') { x.tp = 'fat'; x.car = p.car; } else if (p.tipo === 'div') x.tp = 'amo'; x.t = p.t; x.c = p.c || ''; x.s = p.s || ''; continue; }
    if (fatu && K.length) { x.tp = 'fat'; x.car = (K.find(k => x.n.includes(cru(k.t))) || K[0]).id; x.t = 'Fatura ' + S.car[x.car].t; continue; }
    const igual = M.filter(m => m.xt && Math.sign(F.efeito(m, m.tp === 'tra' && sn > 0 ? m.dst : m.con)) === sn && ['des', 'rec', 'tra'].includes(m.tp) && (m.xn || cru(m.t)) === cru(x.t)).pop(); // aprende com o extrato anterior
    if (igual) { if (igual.tp === 'tra') { const o = igual.con === con ? igual.dst : igual.con; if (o !== con) { x.tp = 'tra'; x.outra = o; } } else { x.c = igual.c; x.s = igual.s; } x.t = igual.t; }
    else [x.c, x.s] = F.adivinha(S, x.t + (F.encargo(x.n) ? ' ' + x.n : ''), x.tp);
    if (SOZINHO.test(x.n)) { x.sim = false; x.nota = sn < 0 ? 'Aplicado, não é gasto' : 'Voltou da aplicação, não é entrada'; continue; }
    const y = M.find(m => !usados.has(m.id) && !m.xt && m.con !== con && !m.car && m.pg && F.efeito(m, m.con) === x.v && dist(m.pg, x.d) <= 1); if (y) { usados.add(y.id); x.sim = false; x.nota = `Parece ${y.t}, que está em ${S.con[y.con]?.t || 'outra conta'}`; }
  }
  return itens;
}
const FP = n => /^pix/.test(n) ? 'pix' : /compra.*deb|debito (visa|master|elo)|cartao deb/.test(n) ? 'debito' : /boleto|titulo/.test(n) ? 'boleto' : /^(ted|transfer)/.test(n) ? 'ted' : '';
// O que vai ser gravado para cada linha marcada. Fatura é tratada à parte.
export function virar(x, con) {
  const v = Math.abs(x.v), b = { t: x.t, xn: cru(nome(x.x)), v, d: x.d, pg: x.d, con, c: x.c || '', s: x.s || '', xt: x.xt, fp: FP(x.n), obs: x.x.replace(/\s+/g, ' ').slice(0, 120) }, id = `x_${con}_${x.xt}`, p = x.pend;
  if (p?.tipo === 'div') { const ju = Math.max(0, v - p.pr); return [p.id, { ...b, tp: 'amo', pr: v - ju, ju, ve: p.d, d: p.d, div: p.div, dv: p.dv || 0 }]; }
  if (p?.tipo === 'rec') return ['r_' + p.k, { ...b, tp: x.tp, ve: p.d, d: p.d, rec: p.rec }];
  if (p?.tipo === 'mov') return [p.id, { v, pg: x.d, con, xt: x.xt, c: x.c || '', s: x.s || '' }];
  if (x.tp === 'tra') return [id, { ...b, tp: 'tra', con: x.v < 0 ? con : x.outra, dst: x.v < 0 ? x.outra : con, c: '', s: '' }];
  return [id, { ...b, tp: x.tp }];
}
