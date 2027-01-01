// Motor das finanças: recebe os dados e a data, devolve as contas. Não grava nada e não conhece a tela.
// Valores em centavos inteiros. Previsto é calculado na hora; só vira movimentação quando ela confirma.
import { key, mais } from './datas.js?v=27';
const pad = n => String(n).padStart(2, '0');
export const mesDe = d => d.slice(0, 7);
export const addM = (m, n) => { const t = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return `${Math.floor(t / 12)}-${pad(t % 12 + 1)}`; };
export const ult = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
export const dm = (m, d) => `${m}-${pad(Math.min(d, ult(m)))}`;
// Durante um desenho da tela, as listas são montadas uma vez só.
let MEMO = null; export const numaVez = f => { if (MEMO) return f(); MEMO = new Map(); try { return f(); } finally { MEMO = null; } };
const memo = (k, f) => { if (!MEMO) return f(); let x = MEMO.get(k); if (x === undefined) MEMO.set(k, x = f()); return x; };
export const L = (S, c) => memo(c, () => monta(S, c));
const monta = (S, c) => Object.entries(S[c] || {}).filter(([, x]) => !x.del).map(([id, x]) => ({ ...x, ...deBanco(x), id })).sort((a, b) => a.id < b.id ? -1 : 1);
const vivo = (S, c, id) => { const x = S[c]?.[id]; return x && !x.del ? { ...x, id } : null; };
export const um = vivo;
const soma = l => l.reduce((a, x) => a + x, 0);
// Juros, tarifa e IOF moravam em "Obrigações financeiras". Agora têm casa própria, e o que já estava anotado acompanha.
export const deBanco = x => x.c !== 'obr' ? null : x.s === 'obr0' ? { c: 'ban', s: 'ban1' } : x.s === 'obr1' ? { c: 'ban', s: /anuidade/i.test(x.t || '') ? 'ban3' : 'ban0' } : x.s === 'obr2' && /\biof\b/i.test(x.t || '') ? { c: 'ban', s: 'ban2' } : null;
// As parcelas somam exatamente o total: os centavos que sobram entram nas primeiras.
export const parcelas = (v, n) => { const b = Math.floor(v / n), r = v - b * n; return Array.from({ length: n }, (_, i) => b + (i < r ? 1 : 0)); };

// ---------- categorias ----------
const C = (id, tp, t, ic, cor, ...s) => [id, { tp, t, ic, cor, s }];
const PADRAO = Object.fromEntries([
  C('mor', 'des', 'Moradia', 'casa', 0, 'Aluguel', 'Condomínio', 'Energia', 'Água', 'Internet', 'Gás', 'Casa e limpeza'), C('ali', 'des', 'Alimentação', 'prato', 1, 'Mercado', 'Comer fora', 'Delivery'), C('tra', 'des', 'Transporte', 'carro', 2, 'Aplicativo', 'Combustível', 'Ônibus', 'Estacionamento', 'Manutenção', 'Seguro e imposto'),
  C('sau', 'des', 'Saúde', 'saude', 3, 'Farmácia', 'Consultas', 'Exames', 'Plano de saúde'), C('bel', 'des', 'Beleza e cuidados', 'flor', 4, 'Cabelo', 'Unhas', 'Pele', 'Procedimentos'), C('ves', 'des', 'Roupas e acessórios', 'roupa', 5, 'Roupas', 'Sapatos', 'Acessórios'),
  C('edu', 'des', 'Educação', 'livro', 6, 'Cursos', 'Livros', 'Material'), C('tec', 'des', 'Tecnologia', 'tela', 7, 'Aparelhos', 'Acessórios', 'Conserto'), C('ass', 'des', 'Assinaturas', 'repete', 0, 'Filmes e séries', 'Música', 'Aplicativos', 'IA', 'Plano de celular'),
  C('esp', 'des', 'Esporte e bem-estar', 'peso', 1, 'Academia', 'Muay Thai', 'Equipamentos'), C('laz', 'des', 'Lazer', 'estrela', 2, 'Passeios', 'Viagens', 'Shows e cinema'), C('fam', 'des', 'Família e presentes', 'presente', 3, 'Presentes', 'Ajuda em casa'), C('pet', 'des', 'Pets', 'pata', 4, 'Ração', 'Veterinário', 'Banho'),
  C('ban', 'des', 'Encargos do banco', 'carteira', 7, 'Tarifas', 'Juros', 'IOF', 'Anuidade', 'Limite da conta'), C('obr', 'des', 'Impostos e multas', 'papel', 5, '', '', 'Impostos', 'Multas'), C('fe', 'des', 'Espiritualidade e doações', 'vela', 6, 'Casa e guias', 'Doações'), C('eme', 'des', 'Emergências e imprevistos', 'alerta', 7),
  C('sal', 'rec', 'Salário', 'nota', 0), C('ext', 'rec', 'Renda extra', 'estrela', 1), C('pro', 'rec', 'Pró-labore', 'nota', 2), C('com', 'rec', 'Comissões', 'nota', 3), C('luc', 'rec', 'Distribuição de lucros', 'grafico', 4), C('ben', 'rec', 'Benefícios', 'prato', 5), C('pre', 'rec', 'Presentes', 'presente', 6),
  C('ren', 'rec', 'Rendimentos', 'grafico', 7), C('ven', 'rec', 'Vendas pessoais', 'roupa', 0), C('alu', 'rec', 'Aluguéis', 'casa', 1), C('our', 'rec', 'Outras receitas', 'nota', 2)]);
// As dela completam ou mudam as que já vêm prontas. Subcategoria tem código fixo, para o nome poder mudar sem perder o histórico.
export function cats(S) {
  const o = {}; for (const [id, c] of Object.entries(PADRAO)) o[id] = { ...c, id, pad: 1, s: c.s.map((t, i) => ({ id: id + i, t })).filter(x => x.t) };
  for (const [id, x] of Object.entries(S.cat || {})) if (x.del) delete o[id]; else o[id] = { ...(o[id] || { s: [] }), ...x, id };
  return o;
}
export const nomeCat = (S, c, s) => { const k = cats(S)[c]; if (!k) return 'Sem categoria'; const u = s && k.s.find(x => x.id === s); return u ? u.t : k.t; };
export const usada = (S, c, s) => ['mov', 'rec'].some(k => L(S, k).some(x => s ? x.s === s : x.c === c)) || (!s && !!vivo(S, 'orc', c));
const PISTA = [['ali', 0, /mercado|supermerc|padaria|açougue|feira|hortifr|atacad/], ['ali', 2, /ifood|delivery|rappi/], ['ali', 1, /café|fogão|grill|burger|sushi|churrasc|lanche|almoço|jantar|restaurante|pizza|hamb|sorvete|açaí|bar(\s|$)|comida|doce/], ['tra', 0, /uber|(^|\s)99(\s|$)|táxi/], ['tra', 1, /gasolina|combust|posto|etanol/], ['tra', 2, /ônibus|passagem/], ['tra', 3, /estaciona|pedágio/],
  ['sau', 0, /farmácia|farmais|remédio|drog/], ['sau', 1, /médic|dentista|consulta/], ['sau', 2, /exame/], ['bel', 1, /unha|manicure/], ['bel', 0, /cabelo|salão|shampoo/], ['bel', 2, /skincare|creme|pele|sobrancelha|maquiag|perfume/], ['mor', 0, /aluguel/], ['mor', 2, /(^|\s)luz(\s|$)|energia|cpfl|enel|energisa|cemig/], ['mor', 3, /água|semae|sabesp|saneamento/], ['mor', 4, /internet|wi-?fi/], ['ass', 4, /(^|\s)(claro|vivo|tim)(\s|$)|telefon|(plano|conta)( de| do)? celular|recarga/], ['mor', 1, /condom/], ['mor', 5, /(^|\s)gás(\s|$)/], ['mor', 6, /limpeza|móve/],
  ['ass', 0, /netflix|disney|hbo|prime|globoplay|youtub/], ['ass', 2, /google one|google\W?play|icloud|apple\.com|cloudflare/], ['ass', 1, /spotify|deezer/], ['ass', 3, /claude|chatgpt|gemini/], ['esp', 1, /muay/], ['esp', 0, /academia/], ['edu', 1, /livro/], ['edu', 0, /curso|faculdade|escola/], ['edu', 2, /caderno|papelaria/], ['ves', 0, /roupa|blusa|calça|vestido|camis/], ['ves', 1, /sapato|tênis|sandália/], ['fam', 0, /presente/], ['pet', 0, /ração|petshop|pet shop/], ['pet', 1, /veterin/], ['tec', 0, /celular|notebook|fone/], ['fe', 0, /vela|terreiro|guias/], ['fe', 1, /doação|dízimo/], ['laz', 1, /viagem|hotel/], ['laz', 2, /cinema|show/], ['laz', 0, /festa|passeio|jogo/], ['obr', 2, /imposto|ipva|iptu/], ['obr', 3, /(^|\s)multas?(\s|$)/]];
// Encargo de banco tem palavra própria, e vem antes de tudo para "IOF imposto" não virar imposto.
export const encargo = t => { t = semAc(t.toLowerCase()); return /\biof\b/.test(t) ? 'ban2' : /anuidade/.test(t) ? 'ban3' : /cheque especial|limite (da conta|utiliz)|adiantamento (a )?deposit/.test(t) && !/juros/.test(t) ? 'ban4' : /\bjuros\b|\bmora\b|encargos?\b|multa.*(atraso|fatura|contrat)/.test(t) ? 'ban1' : /\btarifas?\b|^tar\b|cesta (de )?serv|pacote (de )?serv|mensalidade.*(pacote|conta|cesta)|manuten\w* (da |de )?conta/.test(t) ? 'ban0' : ''; };
const semAc = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // banco escreve FARMACIA, sem acento
export function adivinha(S, t, tp = 'des') {
  t = t.toLowerCase(); const ja = L(S, 'mov').filter(m => m.tp === tp && m.c && m.t?.toLowerCase() === t).pop(); if (ja) return [ja.c, ja.s || '']; // aprende com o que ela já escolheu
  if (tp === 'rec') return [/sal[áa]rio|vencimento|provento/.test(t) ? 'sal' : /pizzaria|(^|\s)(bico|freela|extra)(\s|$)/.test(t) ? 'ext' : /rendimento|remunera[çc][ãa]o.*aplic/.test(t) ? 'ren' : /pr[óo]-?labore/.test(t) ? 'pro' : /comiss/.test(t) ? 'com' : /presente/.test(t) ? 'pre' : 'our', ''];
  const B = encargo(t); if (B && cats(S).ban && !cats(S).ban.oc) return ['ban', cats(S).ban.s.some(x => x.id === B) ? B : ''];
  const n = semAc(t), a = PISTA.find(([, , r]) => r.test(t) || new RegExp(semAc(r.source)).test(n)), K = a && cats(S)[a[0]]; return K && !K.oc ? [a[0], K.s.some(x => x.id === a[0] + a[1]) ? a[0] + a[1] : ''] : ['', ''];
}

// ---------- dia útil ----------
// Para salário, sábado conta como dia útil; domingo e feriado nacional, não. Se cair no sábado, o banco costuma pagar na sexta.
function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = (19 * b + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30, f = (32 + 2 * (c % 4) + 2 * Math.floor(d / 4) - e - d % 4) % 7, g = e + f - 7 * Math.floor((b + 11 * e + 22 * f) / 451) + 114; return `${a}-${pad(Math.floor(g / 31))}-${pad(g % 31 + 1)}`; }
const FERIADO = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
const feriado = d => FERIADO.includes(d.slice(5)) || d === mais(-2, pascoa(+d.slice(0, 4)));
export function util(m, n) { let d = m + '-01', k = 0; const w = x => new Date(x + 'T12:00').getDay(); for (;;) { if (w(d) && !feriado(d) && ++k === n) break; d = mais(1, d); } if (w(d) === 6) do d = mais(-1, d); while (!w(d) || feriado(d)); return d; }
export const diaDe = (r, m) => r.du ? util(m, r.du) : dm(m, r.dia);

// ---------- recorrências ----------
const seg = d => mais(-((new Date(d + 'T12:00').getDay() + 6) % 7), d);
export const chave = (r, d) => r.id + '_' + (r.fr === 'ano' ? d.slice(0, 4) : r.fr === 'sem' ? seg(d) : mesDe(d));
// Datas ainda não confirmadas. A chave é o período, então mudar o dia não cria uma segunda cobrança no mesmo mês.
function ocorre(S, r, ate) {
  const o = [], fim = r.ate && r.ate < ate ? r.ate : ate, p = d => { if (d < r.de || d > fim) return; const c = chave(r, d); if (!vivo(S, 'mov', 'r_' + c) && !r.pu?.[c]) o.push({ d, c }); };
  if (r.fr === 'sem') for (let d = r.de; d <= fim; d = mais(7, d)) p(d);
  else if (r.fr === 'ano') for (let a = +r.de.slice(0, 4); a <= +fim.slice(0, 4); a++) p(dm(a + r.de.slice(4, 7), r.dia));
  // Dia variável (unha, por exemplo): vale o dia que ela marcou naquele mês. Sem marcar, conta no último dia conhecido e avisa (sd).
  else for (let m = mesDe(r.de); m <= mesDe(fim); m = addM(m, 1)) { if (!r.dv) { p(diaDe(r, m)); continue; } const c = r.id + '_' + m, x = r.dd?.[c], d = x || diaDe(r, m); if (d <= fim && !vivo(S, 'mov', 'r_' + c) && !r.pu?.[c]) o.push({ d, c, sd: x ? 0 : 1 }); }
  return o;
}
export const proxima = (S, r, hoje = key()) => ocorre(S, r, dm(addM(mesDe(hoje), 13), 31)).find(x => mesDe(x.d) >= mesDe(hoje));

// Valor variável (água, luz): vale o que ela colocou para aquele mês; sem ele, o último pago; sem nada, zero. ab = ainda em aberto.
export const valorRec = (S, r, c) => { if (!r.va) return { v: r.v }; if (c && r.vv?.[c]) return { v: r.vv[c] }; const u = L(S, 'mov').filter(m => m.rec === r.id).sort((a, b) => a.d < b.d ? -1 : 1).pop(); return { v: u ? u.v : r.v || 0, ab: 1 }; };

// ---------- cartões ----------
// Compra no dia do fechamento já vai para a próxima. A fatura leva o nome do mês em que vence.
export const faturaDe = (k, d) => { const m = mesDe(d), f = d >= dm(m, k.fe) ? addM(m, 1) : m; return k.ve > k.fe ? f : addM(f, 1); };
export const fechaEm = (k, f) => dm(k.ve > k.fe ? f : addM(f, -1), k.fe);
export const venceEm = (k, f) => dm(f, k.ve);
export const itens = (S, k, ate) => memo('i' + k.id + ate, () => itens_(S, k, ate));
function itens_(S, k, ate) {
  const o = [];
  for (const m of L(S, 'mov')) if (m.car === k.id) {
    if (m.tp === 'des') { const n = m.n || 1, P = parcelas(m.v, n), f = faturaDe(k, m.d), i0 = (m.pi || 1) - 1; for (let i = i0; i < n; i++) o.push({ id: m.id, ts: m.ts, t: m.t, v: P[i], d: dm(addM(mesDe(m.d), i - i0), +m.d.slice(8)), f: addM(f, i - i0), c: m.c, s: m.s, i: i + 1, n }); }
    if (m.tp === 'est') o.push({ id: m.id, ts: m.ts, t: m.t, v: -m.v, d: m.d, f: faturaDe(k, m.d), c: m.c, s: m.s, i: 1, n: 1, est: 1 });
  }
  for (const r of L(S, 'rec')) if (r.car === k.id && r.tp === 'des') for (const x of ocorre(S, r, ate)) o.push({ rec: r.id, k: x.c, t: r.t, ...valorRec(S, r, x.c), d: x.d, f: faturaDe(k, x.d), c: r.c, s: r.s, i: 1, n: 1, prev: 1 });
  return o;
}
export function fatura(S, k, f, hoje = key(), I = itens(S, k, dm(f, 31))) {
  const it = I.filter(x => x.f === f).sort((a, b) => a.d < b.d ? -1 : 1), calc = soma(it.map(x => x.v)), aj = vivo(S, 'faj', k.id + '_' + f), total = aj ? aj.v : calc;
  const pg = L(S, 'mov').filter(m => m.tp === 'fat' && m.car === k.id && m.fm === f && m.pg), pago = soma(pg.map(m => m.v)), falta = total - pago, fe = fechaEm(k, f), ve = venceEm(k, f);
  return { k, f, it, calc, total, dif: aj ? aj.v - calc : 0, pg, pago, falta, fe, ve, st: falta <= 0 ? (total > 0 || pago ? 'paga' : 'vazia') : ve < hoje ? 'atrasada' : pago ? 'parcial' : hoje >= fe ? 'fechada' : 'aberta' };
}
export function faturas(S, k, hoje = key(), ate = addM(mesDe(hoje), 12)) {
  const I = itens(S, k, dm(ate, 31)), porF = new Map(), F = new Set(I.map(x => x.f)); L(S, 'faj').forEach(a => a.car === k.id && F.add(a.fm)); L(S, 'mov').forEach(m => m.tp === 'fat' && m.car === k.id && F.add(m.fm));
  return [...F].sort().filter(f => f <= ate || I.some(x => x.f === f && !x.prev)).map(f => { if (!porF.size) I.forEach(x => porF.has(x.f) ? porF.get(x.f).push(x) : porF.set(x.f, [x])); return fatura(S, k, f, hoje, porF.get(f) || []); });
}

// ---------- dívidas ----------
export const restante = (S, d, ate = '9999') => d.sal - soma(L(S, 'mov').filter(m => m.tp === 'amo' && m.div === d.id && (m.dv || 0) === (d.ac || 0) && m.pg && m.pg <= ate).map(m => m.pr));
// O que falta pagar. Se ela adiantar dinheiro, as últimas parcelas encolhem ou somem.
export function aPagar(S, d) {
  const o = []; let r = restante(S, d); const P = parcelas(d.sal, d.n);
  for (let i = 0; i < d.n && r > 0; i++) { const c = `d_${d.id}_${d.ac || 0}_${i}`; if (vivo(S, 'mov', c)) continue; const pr = Math.min(P[i], r), ju = Math.max(0, d.vp - P[i]); r -= pr; o.push({ c, i: i + 1, d: dm(addM(mesDe(d.de), i), +d.de.slice(8)), pr, ju, v: pr + ju }); }
  if (r > 0 && o.length) { const u = o[o.length - 1]; u.pr += r; u.v += r; }
  return o;
}

// ---------- saldos ----------
// O efeito de cada movimentação confirmada nas contas dela.
const SAI = { des: 1, fat: 1, apo: 1, gua: 1, amo: 1 }, ENTRA = { rec: 1, res: 1, ret: 1, emp: 1, ren: 1, est: 1 };
export const efeito = (m, c) => !m.pg || m.car && m.tp !== 'fat' ? 0 : m.tp === 'tra' ? (m.con === c ? -m.v : 0) + (m.dst === c ? m.v : 0) : m.con !== c ? 0 : SAI[m.tp] ? -m.v : ENTRA[m.tp] ? m.v : 0;
export const saldo = (S, c, ate = '9999') => (c.si || 0) + soma(L(S, 'mov').filter(m => m.pg && m.pg >= (c.sd || '') && m.pg <= ate).map(m => efeito(m, c.id)));
export const cofre = (S, c, ate = '9999') => (c.si || 0) + soma(L(S, 'mov').filter(m => m.cof === c.id && m.pg && m.pg <= ate).map(m => m.tp === 'ret' ? -m.v : m.v));
export const investido = (S, c, ate = '9999') => (c.si || 0) + soma(L(S, 'mov').filter(m => m.inv === c.id && m.pg && m.pg <= ate).map(m => m.tp === 'res' ? -m.v : m.v));
export function patrimonio(S, ate = key()) {
  const ja = x => !x.sd || x.sd <= ate, con = soma(L(S, 'con').filter(ja).map(c => saldo(S, c, ate))), cof = soma(L(S, 'cof').filter(ja).map(c => cofre(S, c, ate))), inv = soma(L(S, 'inv').filter(ja).map(c => investido(S, c, ate))), bem = soma(L(S, 'bem').filter(ja).map(b => b.v)), div = soma(L(S, 'div').filter(ja).map(d => Math.max(0, restante(S, d, ate))));
  // Cartão: tudo o que já foi comprado e ainda não foi pago, com as parcelas que faltam.
  let car = 0; for (const k of L(S, 'car')) { const compra = id => vivo(S, 'mov', id)?.d <= ate, I = itens(S, k, ate).filter(x => !x.prev && compra(x.id)), F = new Set(I.map(x => x.f)); L(S, 'faj').forEach(a => a.car === k.id && F.add(a.fm)); for (const f of F) { const a = vivo(S, 'faj', k.id + '_' + f); car += a && fechaEm(k, a.fm) <= mais(31, ate) ? a.v : soma(I.filter(x => x.f === f).map(x => x.v)); } car -= soma(L(S, 'mov').filter(m => m.tp === 'fat' && m.car === k.id && m.pg && m.pg <= ate).map(m => m.v)); }
  return { con, cof, inv, bem, div, car, tem: con + cof + inv + bem, deve: div + car, liq: con + cof + inv + bem - div - car };
}

// ---------- o que está por vir ----------
// sn: 1 entra, -1 sai. Atrasados continuam na lista até ela confirmar.
export const pendentes = (S, ate, hoje = key()) => memo('p' + ate + hoje, () => pend_(S, ate, hoje));
function pend_(S, ate, hoje) {
  const o = [], p = (id, tipo, d, t, v, sn, x = {}) => { if (d <= ate) o.push({ id, tipo, d, t, v, sn, at: d < hoje, ...x }); };
  for (const m of L(S, 'mov')) if (!m.pg && !m.car) p(m.id, 'mov', m.ve || m.d, m.t, m.v, m.tp === 'rec' ? 1 : m.tp === 'tra' ? 0 : -1, { c: m.c, s: m.s, con: m.con });
  for (const r of L(S, 'rec')) if (!r.car) for (const x of ocorre(S, r, ate)) p('r_' + x.c, 'rec', x.sd && x.d < hoje && mesDe(x.d) === mesDe(hoje) ? hoje : x.d, r.t, valorRec(S, r, x.c).v, r.tp === 'rec' ? 1 : -1, { ab: valorRec(S, r, x.c).ab, c: r.c, s: r.s, con: r.con, rec: r.id, k: x.c, ass: r.ass, sd: x.sd });
  for (const k of L(S, 'car')) for (const f of faturas(S, k, hoje, mesDe(ate))) if (f.falta > 0) p(`f_${k.id}_${f.f}`, 'fat', f.ve, 'Fatura ' + k.t, f.falta, -1, { car: k.id, f: f.f, con: k.con });
  for (const d of L(S, 'div')) for (const x of aPagar(S, d)) p(x.c, 'div', x.d, `${d.t}, ${x.i} de ${d.n}`, x.v, -1, { div: d.id, pr: x.pr, ju: x.ju, con: d.con, c: 'ban', s: 'ban1' });
  return o.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t < b.t ? -1 : 1);
}

// ---------- linhas: a base única dos relatórios ----------
// re = quanto conta como receita, de = quanto conta como despesa. Transferência, fatura, aporte, cofre e principal de dívida contam zero.
export function linhas(S, de, ate, hoje = key()) {
  const o = [], p = x => { if (x.d >= de && x.d <= ate) o.push({ re: 0, de: 0, ...x }); };
  for (const m of L(S, 'mov')) {
    if (m.car && m.tp !== 'fat') continue;
    const d = m.pg || m.ve || m.d, st = m.pg ? 'feito' : d < hoje ? 'atrasado' : 'previsto', b = { id: m.id, ts: m.ts, mt: m.tp, d, t: m.t, v: m.v, c: m.c || '', s: m.s || '', con: m.con || '', dst: m.dst || '', car: m.car || '', st };
    p(m.tp === 'rec' ? { ...b, re: m.v } : m.tp === 'des' ? { ...b, de: m.v } : m.tp === 'est' ? { ...b, de: -m.v } : m.tp === 'ren' ? { ...b, c: 'ren', re: m.v } : m.tp === 'amo' ? { ...b, c: 'ban', s: 'ban1', de: m.ju || 0 } : b);
  }
  for (const k of L(S, 'car')) {
    for (const x of itens(S, k, ate)) p({ id: x.id, ts: x.ts, rec: x.rec, ab: x.ab, k: x.k, mt: x.est ? 'est' : 'des', d: x.d, t: x.t + (x.n > 1 ? ` ${x.i}/${x.n}` : ''), v: Math.abs(x.v), c: x.c || '', s: x.s || '', con: '', car: k.id, st: x.prev || x.d > hoje ? 'previsto' : 'feito', de: x.v });
    for (const a of L(S, 'faj')) if (a.car === k.id) { const f = fatura(S, k, a.fm, hoje); if (f.dif) p({ mt: 'aju', d: f.fe, t: 'Diferença da fatura ' + k.t, v: Math.abs(f.dif), c: '', s: '', con: '', car: k.id, st: f.fe > hoje ? 'previsto' : 'feito', de: f.dif }); }
  }
  for (const e of pendentes(S, ate, hoje)) if (e.tipo !== 'mov') p({ ev: e.id, ab: e.ab, sd: e.sd, mt: e.tipo === 'fat' ? 'fat' : e.tipo === 'div' ? 'amo' : e.sn > 0 ? 'rec' : 'des', d: e.d, t: e.t, v: e.v, c: e.c || '', s: e.s || '', con: e.con || '', car: e.car || '', st: e.at ? 'atrasado' : 'previsto', re: e.tipo === 'rec' && e.sn > 0 ? e.v : 0, de: e.tipo === 'div' ? e.ju : e.tipo === 'rec' && e.sn < 0 ? e.v : 0 });
  return o.sort((a, b) => a.d > b.d ? -1 : a.d < b.d ? 1 : (b.ts || 0) - (a.ts || 0) || ((a.id || a.ev || '') > (b.id || b.ev || '') ? -1 : 1)); // no mesmo dia, o anotado por último vem primeiro
}
export const filtra = (l, f) => l.filter(x => (!f.tp || x.mt === f.tp) && (!f.con || x.con === f.con || x.dst === f.con) && (!f.car || x.car === f.car) && (!f.c || (f.c === '-' ? !x.c && (x.de || x.re) : x.c === f.c)) && (!f.s || x.s === f.s) && (!f.st || x.st === f.st) && (!f.q || x.t?.toLowerCase().includes(f.q.toLowerCase())));
export const tot = (l, k, st) => soma(l.filter(x => !st || (st === 'feito' ? x.st === st : x.st !== 'feito')).map(x => x[k]));
export const porCat = l => { const o = {}; for (const x of l) if (x.de) o[x.c] = (o[x.c] || 0) + x.de; return Object.entries(o).filter(x => x[1]).sort((a, b) => b[1] - a[1]); };

// ---------- o mês ----------
export function resumo(S, hoje = key()) {
  const m = mesDe(hoje), fim = dm(m, 31), l = linhas(S, m + '-01', fim, hoje), P = pendentes(S, fim, hoje), disp = soma(L(S, 'con').map(c => saldo(S, c)));
  const entra = P.filter(e => e.sn > 0 && e.d >= m + '-01'), sai = P.filter(e => e.sn < 0), comp = soma(sai.map(e => e.v)), vem = soma(entra.map(e => e.v)), livre = disp + vem - comp, dias = ult(m) - +hoje.slice(8) + 1;
  const pagos = L(S, 'mov').filter(x => x.pg && mesDe(x.pg) === m), O = L(S, 'orc'), gc = Object.fromEntries(porCat(l.filter(x => x.st === 'feito')));
  const F = L(S, 'car').flatMap(k => faturas(S, k, hoje)), pat = patrimonio(S, hoje);
  return { m, disp, recR: tot(l, 're', 'feito'), recP: vem, desR: tot(l, 'de', 'feito'), saidas: soma(pagos.filter(x => ['des', 'fat', 'amo'].includes(x.tp) && !(x.car && x.tp === 'des')).map(x => x.v)), pend: sai.filter(e => !e.at), atr: sai.filter(e => e.at), comp, livre, dias, dia: Math.max(0, Math.floor(livre / dias)), ult: ult(m), fatAgora: soma(F.filter(f => f.f <= m && f.falta > 0).map(f => f.falta)), fatDepois: soma(F.filter(f => f.f > m && f.falta > 0).map(f => f.falta)), ...{ inv: pat.inv, cof: pat.cof, div: pat.div, pat }, orc: soma(O.map(o => o.v)), orcLivre: soma(O.map(o => o.v - (gc[o.id] || 0))), temOrc: O.length, l, gc };
}
// Próximos 12 meses. O orçamento entra como gasto do dia a dia, só no que ainda não está coberto por contas previstas.
export function projecao(S, hoje = key(), n = 12) {
  const m0 = mesDe(hoje), fim = dm(addM(m0, n - 1), 31), P = pendentes(S, fim, hoje), O = L(S, 'orc'), l = linhas(S, m0 + '-01', fim, hoje), o = []; let s = soma(L(S, 'con').map(c => saldo(S, c)));
  for (let i = 0; i < n; i++) {
    const m = addM(m0, i), E = P.filter(e => i ? mesDe(e.d) === m : mesDe(e.d) <= m), ent = soma(E.filter(e => e.sn > 0 && e.d >= m0 + '-01').map(e => e.v)), sai = soma(E.filter(e => e.sn < 0).map(e => e.v)), pc = Object.fromEntries(porCat(l.filter(x => mesDe(x.d) === m))), dia = soma(O.map(x => Math.max(0, x.v - (pc[x.id] || 0))));
    s += ent - sai - dia; o.push({ m, ent, sai, dia, s });
  } return o;
}

// ---------- entrada de dados ----------
const TP = ['rec', 'des', 'tra', 'fat', 'apo', 'res', 'gua', 'ret', 'emp', 'amo', 'ren', 'est'], DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const dataOk = d => DATA.test(d || '') && !isNaN(new Date(d + 'T12:00')) && +d.slice(8) <= ult(mesDe(d));
// Devolve o que está errado, ou vazio.
export function confere(S, m, hoje = key()) {
  const tem = (c, id) => !!vivo(S, c, id);
  if (!TP.includes(m.tp)) return 'Tipo desconhecido.';
  if (!Number.isSafeInteger(m.v) || (m.tp === 'ren' ? !m.v : m.v <= 0) || Math.abs(m.v) > 1e12) return 'Coloque o valor.';
  if (!dataOk(m.d)) return 'Confira o dia.';
  if (m.pg && (!dataOk(m.pg) || m.pg > hoje)) return 'O pagamento não pode ser em um dia que ainda não chegou.';
  if (m.ve && !dataOk(m.ve)) return 'Confira o vencimento.';
  if (m.car && !tem('car', m.car)) return 'Escolha o cartão.';
  if (!(m.car && m.tp !== 'fat') && !(m.tp === 'ren' && !m.con) && !tem('con', m.con)) return 'Escolha a conta.';
  if (m.tp === 'tra' && (!tem('con', m.dst) || m.dst === m.con)) return 'Escolha outra conta para receber.';
  if (['apo', 'res'].includes(m.tp) && !tem('inv', m.inv)) return 'Escolha o investimento.';
  if (['gua', 'ret'].includes(m.tp) && !tem('cof', m.cof)) return 'Escolha o cofre.';
  if (m.tp === 'amo' && (!tem('div', m.div) || m.pr < 0 || m.ju < 0 || m.pr + m.ju !== m.v)) return 'Os juros não podem passar do valor pago.';
  if (m.n && (!Number.isInteger(m.n) || m.n < 1 || m.n > 120 || (m.pi || 1) > m.n || (m.pi || 1) < 1)) return 'Confira as parcelas.';
  return '';
}
// Traz o que ela já tinha na versão simples. Cada item tem código fixo: rodar de novo, ou em outro aparelho, não duplica.
export function herdar(S, por, hoje = key()) {
  const m = mesDe(hoje), G = L(S, 'gas'), F = L(S, 'fix'), Pt = L(S, 'pot'), ren = S.um?.renda?.x || 0; if (!G.length && !F.length && !Pt.length && !ren) return 0;
  let n = 0; const MAPA = { mercado: ['ali', 'ali0'], comer: ['ali', 'ali1'], transp: ['tra', ''], casa: ['mor', ''], saude: ['sau', ''], beleza: ['bel', ''], lazer: ['laz', ''], estudo: ['edu', ''] }, novo = (c, id, x) => { if (!S[c]?.[id]) { por(c, id, x); n++; } };
  if (!L(S, 'con').length) novo('con', 'c0', { t: 'Minha conta', tp: 'corrente', si: 0, sd: m + '-01', nova: 1 });
  const con = S.con?.c0 && !S.con.c0.del ? 'c0' : L(S, 'con')[0]?.id;
  if (ren) novo('rec', 'renda', { tp: 'rec', t: 'O que entra por mês', v: ren, c: 'sal', fr: 'mes', dia: 31, de: m + '-01', con });
  for (const g of G) { const [c, s] = MAPA[g.c] || ['', '']; novo('mov', 'g_' + g.id, { tp: g.in ? 'rec' : 'des', t: g.t, v: g.v, d: g.d, pg: g.d, con, c: g.in ? 'our' : c, s }); }
  for (const f of F) { const de = f.de || m + '-01'; novo('rec', 'f' + f.id, { tp: 'des', t: f.t, v: f.v, c: adivinha(S, f.t)[0], s: adivinha(S, f.t)[1], fr: 'mes', dia: f.dia, de, con }); for (const k of Object.keys(f.pago || {})) { const d = dm(k, f.dia), pg = d > hoje ? hoje : d; novo('mov', `r_f${f.id}_${k}`, { tp: 'des', t: f.t, v: f.v, c: adivinha(S, f.t)[0], s: adivinha(S, f.t)[1], d, pg, con, rec: 'f' + f.id }); } }
  for (const p of Pt) { const x = Math.max(0, p.mv?.[m] || 0), v = Math.min(x, p.v || 0); novo('cof', p.id, { t: p.t, alvo: p.alvo || 0, si: (p.v || 0) - v, sd: m + '-01' }); if (v) novo('mov', 'p_' + p.id, { tp: 'gua', t: p.t, v, d: hoje, pg: hoje, con, cof: p.id }); }
  return n;
}
