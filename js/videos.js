// O canal: cada vídeo com o roteiro em partes, para planejar e para ler na hora de gravar. O texto fica só na conta dela.
import { E, por, tirar, lista } from './estado.js?v=35';
import { key, mais, wd } from './datas.js?v=35';
import { arte } from './icones.js?v=35';
let U, aberto = '', ed = null, lendo = null, tam = 1, luz = null; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), FASES = [['Ideia', 'lampada'], ['Roteiro', 'lapis'], ['Gravado', 'camera'], ['Editado', 'tesoura'], ['No ar', 'play']], TAM = [24, 32, 40];
const todos = () => lista('vid').sort((a, b) => a.n - b.n), um = i => { const x = E().vid[i]; return x && !x.del ? { id: i, ...x } : null; }, vivo = i => i && E().ev[i] && !E().ev[i].del ? E().ev[i] : null, dia = d => +d.slice(8) + '/' + +d.slice(5, 7);
// "1. Gancho (0:00 a 0:15): fala" vira uma parte com nome, tempo e texto. Sem números, cada parágrafo é uma parte.
export function partes(txt = '') {
  const L = txt.replace(/\r/g, '').replace(/\*\*/g, '').split('\n'), num = /^\s*\d{1,2}\s*[.)-]\s+/, tem = L.filter(l => num.test(l)).length > 1, o = []; let p = null, antes = [];
  if (tem) for (const l of L) { if (num.test(l)) o.push(p = [l.replace(num, '')]); else if (p) p.push(l); else if (l.trim()) antes.push(l); }
  else for (const b of txt.replace(/\r/g, '').replace(/\*\*/g, '').split(/\n\s*\n/)) if (b.trim()) o.push(b.trim().split('\n'));
  if (antes.length) o.unshift(antes);
  return o.map(l => { const m = l[0].match(/^\s*([^:"“”]{2,48}?)\s*(?:\(([^)]*\d:\d\d[^)]*)\))?\s*:\s*(.*)$/), t = m && !/\d$/.test(m[1]) || m?.[2] ? m[1].trim() : ''; return { t, h: m?.[2] || '', x: (t ? [m[3], ...l.slice(1)] : l).join('\n').replace(/\n{3,}/g, '\n\n').trim() }; }).filter(x => x.t || x.x);
}
const resumo = () => { const v = todos().find(x => x.st < 4); return v ? `vídeo ${v.n}: ${['só a ideia', 'roteiro pronto', 'já gravado', 'editado'][v.st]}` : todos().length ? 'tudo no ar' : 'comece pelo vídeo 1'; };
const trilha = (v, bt) => `<div class="ytf ${bt ? 'bt_' : ''}">${FASES.map(([t, d], i) => `<${bt ? `button data-y="fase" data-i="${i}" aria-pressed="${v.st === i}"` : 'span'} class="${i <= v.st ? 'f' : ''}"><i>${arte(d)}</i>${bt ? t : ''}</${bt ? 'button' : 'span'}>`).join('')}</div>`;
export function desenha(vendo) {
  const { esc } = U; $('yt-p').innerHTML = `<button class="ytp" data-y="ir">${arte('play')}<span><b>YouTube</b><em>${resumo()}</em></span>${U.SETA}</button>`; if (!vendo) return;
  const v = um(aberto); if (!v) aberto = ''; $('yt-v').lastChild.data = v ? 'Vídeos' : 'Cabeça'; $('yt-h').hidden = !!v;
  if (!v) { $('yt-c').innerHTML = todos().map(x => `<button class="ytc" data-y="abre" data-i="${esc(x.id)}"><span class="avh">vídeo ${x.n}</span><b>${esc(x.t)}</b>${trilha(x)}</button>`).join('') || `<div class="ytz">${arte('camera')}<p>Guarde aqui cada vídeo com o roteiro. Na hora de gravar, ele abre em letra grande.</p><button class="bt larga" data-y="novo">Criar o vídeo 1</button></div>`; return; }
  const P = partes(v.r), g = P.filter((_, i) => v.g?.[i]).length, e = vivo(v.ev);
  $('yt-c').innerHTML = `<p class="avh">vídeo ${v.n}</p><h2 class="ytt">${esc(v.t)}</h2>${trilha(v, 1)}${P.length ? `<button class="bt larga" data-y="ler">Ler para gravar</button>` : `<button class="bt larga" data-y="edita">Colocar o roteiro</button>`}<div class="yta"><button class="pi" data-y="dia">${e ? `Gravar em ${dia(e.d)}` : 'Marcar o dia'}</button><button class="pi" data-y="edita">Editar</button></div>${P.length ? `<section class="se"><h3>Roteiro</h3><p class="avh">${g === P.length ? 'tudo gravado' : g ? `${g} de ${P.length} ${g === 1 ? 'parte gravada' : 'partes gravadas'}` : P.length === 1 ? 'uma parte' : `${P.length} partes`}</p><div class="yts">${P.map((p, i) => `<article class="${v.g?.[i] ? 'ok' : ''}"><header><i>${i + 1}</i><div><b>${esc(p.t || 'Parte ' + (i + 1))}</b>${p.h ? `<em>${esc(p.h)}</em>` : ''}</div><button class="ck tkf" data-y="parte" data-i="${i}" aria-pressed="${!!v.g?.[i]}" aria-label="Gravei a parte ${i + 1}"><svg viewBox="0 0 24 24"><use href="#flr"/></svg></button></header><p>${esc(p.x)}</p></article>`).join('')}</div></section>` : ''}`;
}
// ---------- ler para gravar: uma parte por vez, tela inteira, sem apagar a tela ----------
async function acende() { try { luz = await navigator.wakeLock?.request('screen'); } catch {} }
function mostra() { const p = lendo.P[lendo.i], n = lendo.P.length; $('ler').innerHTML = `<header><span>${lendo.i + 1} de ${n}${p.h ? ', ' + U.esc(p.h) : ''}</span><button data-y="menor" aria-label="Letra menor" ${tam ? '' : 'disabled'}>A−</button><button data-y="maior" aria-label="Letra maior" ${tam < 2 ? '' : 'disabled'}>A+</button><button data-y="sai" aria-label="Fechar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><div style="font-size:${TAM[tam]}px;line-height:${TAM[tam] * 1.4}px">${p.t ? `<p class="avh">${U.esc(p.t)}</p>` : ''}<p>${U.esc(p.x)}</p></div><footer><button class="pi" data-y="volta" ${lendo.i ? '' : 'disabled'}>Voltar</button><button class="bt" data-y="prox">${lendo.i < n - 1 ? 'Gravei, próxima' : 'Gravei, terminar'}</button></footer>`; $('ler').scrollTop = 0; }
export function fechaLer() { lendo = null; $('ler').hidden = true; $('ler').innerHTML = ''; document.body.classList.remove('lendo'); luz?.release?.().catch(() => {}); luz = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && lendo) acende(); });
export const lista_ = () => { aberto = ''; };
const prox = () => Math.max(0, ...todos().map(x => x.n)) + 1;
function form(v) { const n = v?.n || prox(); ed = { id: v?.id || '', n }; U.abre(`Vídeo ${n}`, `<label class="cp">Nome do vídeo<input id="yt-t" value="${U.esc(v?.t || '')}" maxlength="90" autocomplete="off"></label><label class="cp">Roteiro<textarea id="yt-r" class="ytr" placeholder="1. Gancho (0:00 a 0:15): a primeira frase&#10;2. O que é o vídeo: ...">${U.esc(v?.r || '')}</textarea></label><p class="no" style="margin-top:8px">Pode colar inteiro. Comece cada parte com um número, e ele separa sozinho.</p><p class="er" id="yt-e" role="alert"></p><div class="li"><button class="bt" data-y="guarda">Guardar</button>${v ? '<button class="lk" data-y="apaga">Apagar o vídeo</button>' : ''}</div>`); }
export function toque(D) {
  const a = D.y, v = um(aberto), fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'ir') { aberto = ''; U.ir('yt'); } else if (a === 'volta0') { if (aberto) { aberto = ''; U.draw(); scrollTo(0, 0); } else U.ir('cabeca'); }
  else if (a === 'abre') { aberto = D.i; U.draw(); scrollTo(0, 0); } else if (a === 'novo') form(); else if (a === 'edita') form(v);
  else if (a === 'guarda') { const t = $('yt-t').value.trim(), r = $('yt-r').value.trim(), x = ed.id ? um(ed.id) : null; if (!t) { $('yt-e').textContent = 'Dê um nome ao vídeo.'; return; } const mudou = partes(r).length !== partes(x?.r).length; aberto = por('vid', ed.id, { n: ed.n, t, r, st: x ? (x.st === 0 && r && !x.r ? 1 : x.st) : r ? 1 : 0, ...(mudou ? { g: {} } : {}) }); fim(); }
  else if (a === 'apaga') U.abre('Apagar?', `<p>O vídeo ${v.n} e o roteiro saem daqui.</p><div class="li"><button class="bt" data-y="sim">Apagar</button><button class="lk" data-sai>Deixar como está</button></div>`);
  else if (a === 'sim') { tirar('vid', aberto); aberto = ''; fim(); }
  else if (a === 'fase') { por('vid', aberto, { st: +D.i }); U.draw(); }
  else if (a === 'parte') { const g = { ...v.g }; g[D.i] ? delete g[D.i] : g[D.i] = 1; por('vid', aberto, { g }); U.draw(); }
  else if (a === 'dia') { const e = vivo(v.ev); U.abre('Dia de gravar', `<p>${U.esc(v.t)}</p><div class="dd"><label class="cp">Dia<input id="yt-d" type="date" min="${key()}" value="${e && e.d >= key() ? e.d : mais((6 - wd(key()) + 7) % 7 || 7)}"></label><label class="cp">Hora<input id="yt-o" type="time" value="${U.esc(e ? e.h : '09:00')}"></label></div><p class="er" id="yt-e" role="alert"></p><div class="li"><button class="bt" data-y="marca">Guardar</button></div>`); }
  else if (a === 'marca') { const d = $('yt-d').value, h = $('yt-o').value; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < key()) { $('yt-e').textContent = 'Escolha um dia de hoje em diante.'; return; } const ev = por('ev', vivo(v.ev) ? v.ev : '', { t: `Gravar o vídeo ${v.n}`, d, h, a: 'pro' }); por('vid', aberto, { ev }); fim(); }
  else if (a === 'ler') { const P = partes(v.r), i = P.findIndex((_, k) => !v.g?.[k]); lendo = { P, i: Math.max(0, i) }; $('ler').hidden = false; document.body.classList.add('lendo'); mostra(); acende(); }
  else if (a === 'menor' || a === 'maior') { tam = Math.max(0, Math.min(2, tam + (a === 'maior' ? 1 : -1))); mostra(); }
  else if (a === 'sai') fechaLer();
  else if (a === 'volta') { lendo.i--; mostra(); }
  else if (a === 'prox') { const g = { ...v.g, [lendo.i]: 1 }, tudo = lendo.P.every((_, i) => g[i]); por('vid', aberto, { g, ...(tudo && v.st < 2 ? { st: 2 } : {}) }); if (lendo.i < lendo.P.length - 1) { lendo.i++; mostra(); } else fechaLer(); U.draw(); }
}
