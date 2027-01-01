// Contas do dinheiro: entende o que ela disse e calcula quanto sobra. Valores sempre em centavos.
import { key, mais } from './datas.js?v=3';
export const R = c => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const CAT = { mercado: 'Mercado', comer: 'Comer fora', transp: 'Transporte', casa: 'Casa', saude: 'Saúde', beleza: 'Beleza', lazer: 'Lazer', estudo: 'Estudo', outros: 'Outros' };
const PISTA = [['mercado', /mercado|supermerc|padaria|açougue|feira|hortifr|atacad/], ['comer', /café|lanche|almoço|jantar|restaurante|pizza|ifood|hamb|sorvete|açaí|bar(\s|$)|comida|doce/], ['transp', /uber|99|ônibus|gasolina|combust|posto|estaciona|passagem|pedágio|táxi/], ['saude', /farmácia|remédio|médic|dentista|consulta|exame|drog/], ['beleza', /unha|cabelo|salão|sobrancelha|maquiag|perfume|skincare|creme|shampoo/], ['casa', /aluguel|luz|água|internet|energia|condom|gás|móve|limpeza/], ['estudo', /livro|curso|caderno|escola|faculdade|papelaria/], ['lazer', /cinema|show|viagem|presente|festa|netflix|spotify|jogo|passeio|roupa|sapato/]];
export const categoria = t => PISTA.find(([, r]) => r.test(t.toLowerCase()))?.[0] || 'outros';

const N = { um: 1, uma: 1, dois: 2, duas: 2, três: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
const P = Object.keys(N).sort((a, b) => b.length - a.length).join('|') + '|mil';
// "cinquenta e dois" vira 52
const numeros = t => t.replace(new RegExp(`(?<![\\wà-ú])(?:${P})(?:\\s+e\\s+(?:${P})|\\s+(?:${P}))*(?![\\wà-ú])`, 'gi'), (m, i, tudo) => {
  if (/^(um|uma)$/i.test(m) && !/^\s*(real|reais)/i.test(tudo.slice(i + m.length))) return m;
  let tot = 0, at = 0; for (const p of m.toLowerCase().split(/\s+e\s+|\s+/)) { if (p === 'mil') { tot += (at || 1) * 1000; at = 0; } else at += N[p]; } return String(tot + at); });
const limpo = s => +s.replace(/\./g, '');
export const valor = s => { const m = String(s).match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2}))?(?!\d)/); return m ? limpo(m[1]) * 100 + (m[2] ? +m[2].padEnd(2, '0') : 0) : 0; };
export function lerGasto(txt) {
  const t = numeros(txt.replace(/(\d+)\s*mil(?![\wà-ú])/gi, (x, n) => String(n * 1000))), m = t.match(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:[,.](\d{1,2})(?!\d))?(\s*mil(?![\wà-ú]))?(?:\s*(?:reais|real|conto|contos))?(?:\s+e\s+(\d{2})(?!\d)(?:\s*centavos)?)?/i);
  if (!m) return null;
  const v = limpo(m[1]) * 100 * (m[3] ? 1000 : 1) + (m[2] ? +m[2].padEnd(2, '0') : m[4] ? +m[4] : 0);
  if (!v || v > 1e10) return null;
  const ent = /(^|\s)(recebi|ganhei|entrou|caiu|recebimento)(\s|$)/i.test(t), ontem = /(^|\s)ontem(\s|$)/i.test(t);
  let r = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/(^|\s)(gastei|paguei|comprei|foi|deu|recebi|ganhei|entrou|caiu|hoje|ontem|anota|anotar|mais)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').replace(/^[\s,.]*((no|na|nos|nas|em|de|do|da|com|num|numa|um|uma|o|a|pelo|pela|pro|pra)\s+)+/i, '').replace(/(\s+(no|na|em|de|do|da|com|por|a|e))+\s*$/i, '').replace(/[\s,.]+$/, '').trim();
  r = r ? r[0].toUpperCase() + r.slice(1) : ent ? 'Entrada' : 'Gasto';
  return { v, t: r, in: ent ? 1 : 0, c: ent ? '' : categoria(r), d: ontem ? mais(-1) : key() };
}
// Lê o texto de um comprovante e acha valor, quem recebeu e a data.
export function lerRecibo(txt) {
  const L = txt.split('\n').map(s => s.trim()).filter(Boolean), vs = [];
  L.forEach((l, i) => { for (const m of l.matchAll(/(R?\s*[$S]\s*)?(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})(?!\d)/g)) { const v = limpo(m[2]) * 100 + +m[3]; if (v) vs.push({ v, p: (m[1] ? 2 : 0) + (/total|valor|pago|pagamento/i.test(l + ' ' + (L[i - 1] || '')) ? 2 : 0) - (/troco|desconto|saldo|taxa|tarifa|subtotal/i.test(l) ? 4 : 0), i }); } });
  vs.sort((a, b) => b.p - a.p || a.i - b.i);
  let q = ''; const k = L.findIndex(l => /^(para|destino|recebedor|favorecido|quem recebeu|estabelecimento|nome do recebedor)\b/i.test(l));
  if (k >= 0) { q = L[k].replace(/^(para|destino|recebedor|favorecido|quem recebeu|estabelecimento|nome do recebedor)\s*:?\s*/i, ''); if (q.length < 3) q = (L[k + 1] || '').replace(/^nome\s*:?\s*/i, ''); }
  if (!q) q = L.find(l => /[a-zà-ú]{4}/i.test(l) && !/comprovante|pix|valor|banco|data|\d{2}\/|cnpj|cupom|r\$/i.test(l)) || '';
  q = q.replace(/[^\wà-úÀ-Ú &.'-]/g, '').trim().slice(0, 40);
  const ME = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], a = txt.match(/(\d{2})\/(\d{2})\/(20\d{2})/), b = txt.match(/(\d{1,2})\s*(?:de\s*)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?\s*(?:de\s*)?(20\d{2})/i);
  let d = a ? `${a[3]}-${a[2]}-${a[1]}` : b ? `${b[3]}-${String(ME.indexOf(b[2].toLowerCase()) + 1).padStart(2, '0')}-${b[1].padStart(2, '0')}` : key();
  if (d > key() || isNaN(new Date(d + 'T12:00')) || d < mais(-365)) d = key();
  return { v: vs[0]?.v || 0, t: q || 'Comprovante', c: categoria(txt), d };
}
// O que sobra no mês: o que entra, menos contas fixas, gastos e o que foi para os potes.
export function conta({ renda, gas, fix, pot }, hoje = key()) {
  const m = hoje.slice(0, 7), doMes = gas.filter(g => g.d.startsWith(m)), soma = l => l.reduce((a, x) => a + x.v, 0);
  const ent = soma(doMes.filter(g => g.in)), gasto = soma(doMes.filter(g => !g.in)), fixo = soma(fix), pote = pot.reduce((a, p) => a + (p.mv?.[m] || 0), 0);
  const ult = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), dias = ult - +hoje.slice(8) + 1, livre = renda + ent - fixo - gasto - pote;
  return { ent, gasto, fixo, pote, livre, dias, dia: Math.max(0, Math.floor(livre / dias)), ult, doMes };
}
// Regra simples e à vista: até um dia de dinheiro é sim, até uma semana é calma, acima disso hoje não.
export function posso(v, c) {
  if (v > c.livre) return ['Hoje não', `Passa do que sobra no mês em ${R(v - Math.max(0, c.livre))}.`];
  const dep = Math.floor((c.livre - v) / c.dias), fim = `Depois dessa compra, ficam ${R(dep)} por dia até o dia ${c.ult}.`;
  if (v <= c.dia) return ['Pode', `Cabe no dinheiro de um dia. ${fim}`];
  if (v <= c.dia * 7 && v <= c.livre / 2) return ['Com calma', `Cabe, mas usa o dinheiro de ${Math.ceil(v / c.dia)} dias. ${fim}`];
  return ['Hoje não', `Cabe, mas leva uma parte grande do mês. ${fim}`];
}
