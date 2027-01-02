// Tudo o que é dela. Fica no aparelho e, com login, na nuvem. Este arquivo não traz nenhum dado pessoal.
const K = 'painel.v1';
const COLS = ['ev', 'cab', 'ano', 'mem', 'alvo', 'um', 'gas', 'fix', 'pot', 'liv', 'pag', 'mm', 'con', 'car', 'mov', 'rec', 'faj', 'div', 'orc', 'inv', 'cof', 'bem', 'cat', 'des', 'tar', 'res', 'vid', 'gd'];
const vazio = () => ({ v: 1, ev: {}, cab: {}, ano: {}, mem: {}, alvo: {}, um: {}, gas: {}, fix: {}, pot: {}, liv: {}, pag: {}, mm: {}, con: {}, car: {}, mov: {}, rec: {}, faj: {}, div: {}, orc: {}, inv: {}, cof: {}, bem: {}, cat: {}, des: {}, tar: {}, res: {}, vid: {}, gd: {} });
let st = vazio();
try { const s = JSON.parse(localStorage.getItem(K)); if (s?.v === 1) st = { ...vazio(), ...s }; } catch {}
const ouvintes = [];
export const aoSalvar = f => ouvintes.push(f);
export const E = () => st;
const gravar = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch {} };
export function trocar(n) { st = { ...vazio(), ...n }; gravar(); }
// Apaga só o que é do painel: os outros apps dela ficam no mesmo endereço.
export function limpar() { st = vazio(); try { Object.keys(localStorage).filter(k => k.startsWith('painel.')).forEach(k => localStorage.removeItem(k)); } catch {} }
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Cada item leva a hora da última mudança. Apagar deixa uma marca, para o item não voltar de outro aparelho.
export function por(col, id, dados) { id ||= novoId(); st[col][id] = { ...(st[col][id]?.del ? {} : st[col][id]), ...dados, ts: Date.now() }; gravar(); ouvintes.forEach(f => f()); return id; }
export function tirar(col, id) { st[col][id] = { del: 1, ts: Date.now() }; gravar(); ouvintes.forEach(f => f()); }
export const lista = col => Object.entries(st[col]).filter(([, x]) => !x.del).map(([id, x]) => ({ id, ...x })).sort((a, b) => a.id < b.id ? -1 : 1);
export const um = (k, pad) => st.um[k]?.x ?? pad;
// Junta dois aparelhos: em cada item vale a mudança mais recente.
export function juntar(a, b) {
  if (b?.v !== 1) return a;
  const o = vazio();
  for (const c in b) if (!COLS.includes(c)) o[c] = b[c]; // guarda o que uma versão mais nova criou
  for (const c of COLS) { o[c] = { ...b[c] }; for (const k in a[c] || {}) if (!o[c][k] || (a[c][k].ts || 0) >= (o[c][k].ts || 0)) o[c][k] = a[c][k]; }
  return o;
}
