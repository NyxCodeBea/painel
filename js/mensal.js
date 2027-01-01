// O que tem todo mês, mas em um dia que muda: unha, sobrancelha, terapia. Passou um, o painel pergunta o próximo.
import { E, por, tirar, lista } from './estado.js?v=29';
import * as G from './grana.js?v=29';
import { key, mais, LD, wd } from './datas.js?v=29';
let U, ed = ''; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), br = d => +d.slice(8) + '/' + +d.slice(5, 7), C = s => s.replace(/^./, c => c.toUpperCase());
const feito = e => !!e.ok?.[e.d] || e.d < key();
// Um mês depois, no mesmo dia da semana: é só a sugestão, ela muda.
const palpite = d => { let x = mais(28, d); while (x <= key()) x = mais(7, x); return x; };
export const some = e => e.mv && feito(e) && !(e.d === key() && e.ok?.[e.d]); // no dia, o que ela marcou continua riscado na tela
export const pedidos = () => lista('ev').filter(e => e.mv && feito(e) && (e.ad || '') <= key()).map(e => ({ ...e, k: key(), h: '', x: `Qual o dia da próxima? A última foi ${br(e.d)}`, prox: 1, ok: false })).concat(G.pedeDia());
export const chips = v => `<p class="rt">Repete</p><div class="esc" style="margin-top:8px">${[['0', 'Só esta vez'], ['1', 'Todo mês, o dia muda']].map(([i, t]) => `<button class="tj" data-j="rep" data-i="${i}" aria-pressed="${i === String(v ? 1 : 0)}">${t}</button>`).join('')}</div>`;
export const comChips = id => { ed = id; return chips(E().ev[id].mv); };
function dia(id, novo) {
  const e = E().ev[id]; ed = id; U.abre(novo ? e.t : 'Mudar o dia', `<p>${novo ? 'Quando é a próxima?' : U.esc(e.t)}</p>${novo ? `<p class="no">A última foi ${LD[wd(e.d)]}, dia ${br(e.d)}.</p>` : ''}<div class="dd"><label class="cp">Dia<input id="jd" type="date" min="${key()}" value="${novo ? palpite(e.d) : e.d}"></label><label class="cp">Hora<input id="jh" type="time" value="${U.esc(e.h || '')}"></label></div><p class="er" id="je" role="alert"></p><div class="li"><button class="bt" data-j="${novo ? 'marca' : 'muda'}">Guardar</button>${novo ? '<button class="lk" data-j="depois">Ainda não marquei</button><button class="lk" data-j="para">Parar de lembrar</button>' : ''}</div>`);
}
export function toque(D, b) {
  const a = D.j, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'prox' && D.i === 'roleta') U.ir('rest'); else if (a === 'prox') D.i.startsWith('r_') ? G.qualDia(D.i) : dia(D.i, 1); else if (a === 'dia') dia(D.i);
  else if (a === 'rep') { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); por('ev', ed, { mv: +D.i }); U.draw(); }
  else if (a === 'marca' || a === 'muda') { const d = $('jd').value, h = $('jh').value, e = E().ev[ed]; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < key()) { $('je').textContent = 'Escolha um dia de hoje em diante.'; return; }
    if (a === 'muda') por('ev', ed, { d, h }); else { por('ev', ed, { mv: 0, ok: { ...e.ok, [e.d]: 1 } }); por('ev', '', { t: e.t, a: e.a, d, h, mv: 1 }); } U.draw(); U.abre('Marcado', `<p>${U.esc(e.t)}: ${LD[wd(d)]}, dia ${br(d)}${h ? ', às ' + h : ''}.</p>${a === 'marca' ? '<p class="no">Depois desse dia, eu pergunto de novo.</p>' : ''}<div class="li"><button class="bt" data-sai>Certo</button></div>`); }
  else if (a === 'depois') { por('ev', ed, { ad: mais(5) }); fim(); }
  else if (a === 'para') { por('ev', ed, { mv: 0 }); fim(); }
}
