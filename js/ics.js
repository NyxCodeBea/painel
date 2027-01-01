// Entende o arquivo de calendário e devolve só os dias que interessam. Não busca nem grava nada.
import { key, mais, wd } from './datas.js?v=30';
const p2 = n => String(n).padStart(2, '0');
const limpa = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').replace(/\s+/g, ' ').trim();
// Hora escrita em outro fuso vira a hora do aparelho.
function deFuso(y, m, d, h, mi, tz) { const alvo = Date.UTC(y, m - 1, d, h, mi); let t = alvo; try { const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }); for (let i = 0; i < 2; i++) { const p = Object.fromEntries(f.formatToParts(new Date(t)).map(x => [x.type, +x.value])); t += alvo - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); } return new Date(t); } catch { return new Date(y, m - 1, d, h, mi); } }
function quando(v, par) { const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{0,2}(Z)?)?/); if (!m) return null; if (!m[4]) return { d: `${m[1]}-${m[2]}-${m[3]}`, h: '' }; const tz = par.match(/TZID="?([^";:]+)/)?.[1], D = m[6] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : tz ? deFuso(+m[1], +m[2], +m[3], +m[4], +m[5], tz) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]); return { d: key(D), h: `${p2(D.getHours())}:${p2(D.getMinutes())}` }; }
const SEM = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], nDias = (a, b) => Math.round((Date.parse(b + 'T12:00Z') - Date.parse(a + 'T12:00Z')) / 864e5), fimMes = (y, m) => new Date(y, m, 0).getDate();
// Os dias em que um evento que se repete cai, até o fim da janela.
function repete(d0, r, ate) {
  const R = Object.fromEntries(r.split(';').map(x => x.split('='))), I = Math.max(1, +R.INTERVAL || 1), u = R.UNTIL ? quando(R.UNTIL, '').d : '', fim = u && u < ate ? u : ate, N_ = +R.COUNT || Infinity, o = [], poe = d => { if (d >= d0 && d <= fim && o.length < N_) o.push(d); return d <= fim && o.length < N_; }, B = (R.BYDAY || '').split(',').filter(Boolean).map(x => { const m = x.match(/^([+-]?\d+)?(\w\w)$/); return m ? [+(m[1] || 0), SEM.indexOf(m[2])] : null; }).filter(Boolean);
  if (R.FREQ === 'DAILY') { for (let d = d0, i = 0; i < 20000; i++, d = mais(I, d)) if (d > fim || (!(B.length && !B.some(b => b[1] === wd(d))) && !poe(d))) break; }
  else if (R.FREQ === 'WEEKLY') { const W = (B.length ? B.map(b => b[1]) : [wd(d0)]).map(x => (x + 6) % 7).sort((a, b) => a - b), s0 = mais(-((wd(d0) + 6) % 7), d0); sai: for (let s = s0, i = 0; s <= fim && i < 5000; i++, s = mais(7 * I, s)) for (const x of W) { const d = mais(x, s); if (d >= d0 && !poe(d)) break sai; } }
  else if (R.FREQ === 'MONTHLY' || R.FREQ === 'YEARLY') {
    const Y = +d0.slice(0, 4), M = +d0.slice(5, 7), D = +d0.slice(8), ano = R.FREQ === 'YEARLY'; sai2: for (let i = 0; i < 2400; i += I) { const t = ano ? (Y + i) * 12 + M - 1 : Y * 12 + M - 1 + i, y = Math.floor(t / 12), m = t % 12 + 1; if (`${y}-${p2(m)}-01` > fim) break; const n = fimMes(y, m), dia = x => `${y}-${p2(m)}-${p2(x)}`; let L = [];
      if (B.length) for (const [q, w] of B) { const T = Array.from({ length: n }, (_, k) => k + 1).filter(x => wd(dia(x)) === w); L.push(...(q ? [T.at(q > 0 ? q - 1 : q)] : T)); } else L = (R.BYMONTHDAY || String(D)).split(',').map(x => +x < 0 ? n + 1 + +x : +x); if (R.BYSETPOS && B.length) { L.sort((a, b) => a - b); L = R.BYSETPOS.split(',').map(x => L.at(+x > 0 ? +x - 1 : +x)); }
      for (const x of L.filter(x => x >= 1 && x <= n).sort((a, b) => a - b)) if (dia(x) >= d0 && !poe(dia(x))) break sai2; } }
  else poe(d0); return o;
}
export function entende(txt, de = key(), ate = mais(7)) {
  const L = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), E = []; let e = null, sub = 0;
  for (const l of L) { if (l === 'BEGIN:VEVENT') { e = { ex: [] }; sub = 0; continue; } if (!e) continue; if (l === 'END:VEVENT') { if (e.i) E.push(e); e = null; continue; } if (l.startsWith('BEGIN:')) { sub++; continue; } if (l.startsWith('END:')) { sub--; continue; } if (sub) continue;
    const m = l.match(/^([A-Z-]+)((?:;(?:"[^"]*"|[^:"])*)?):(.*)$/); if (!m) continue; const [, n, p, v] = m;
    if (n === 'SUMMARY') e.t = limpa(v); else if (n === 'LOCATION') e.l = limpa(v); else if (n === 'UID') e.u = v; else if (n === 'DTSTART') e.i = quando(v, p); else if (n === 'DTEND') e.f = quando(v, p); else if (n === 'RRULE') e.r = v; else if (n === 'EXDATE') v.split(',').forEach(x => { const q = quando(x, p); if (q) e.ex.push(q.d); }); else if (n === 'RECURRENCE-ID') e.rid = quando(v, p)?.d; else if (n === 'STATUS') e.c = v === 'CANCELLED'; }
  const troca = new Set(E.filter(x => x.rid).map(x => x.u + x.rid)), o = [];
  for (const x of E) { if (x.c) continue; const dura = x.f && !x.i.h ? Math.max(1, nDias(x.i.d, x.f.d)) : 1; // evento de vários dias aparece em cada dia
    for (const d of x.r && !x.rid ? repete(x.i.d, x.r, ate) : [x.i.d]) { if (x.r && !x.rid && (x.ex.includes(d) || troca.has(x.u + d))) continue; for (let n = 0; n < Math.min(dura, 60); n++) { const k = mais(n, d); if (k >= de && k <= ate) o.push({ k, h: x.i.h, t: (x.t || 'Sem nome').slice(0, 120), l: (x.l || '').slice(0, 160) }); } } }
  return o.sort((a, b) => a.k + (a.h || '00') < b.k + (b.h || '00') ? -1 : 1).slice(0, 1500);
}
