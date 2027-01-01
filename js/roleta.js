// A roleta dos restaurantes: ela guarda os que quer conhecer, gira e a roleta escolhe o do mês.
import { E, por, tirar, lista } from './estado.js?v=36';
import { key, mais, wd } from './datas.js?v=36';
import * as N from './nuvem.js?v=36';
import { estrelas, EST } from './livros.js?v=36';
let U, ed = null, girando = 0, graus = 0, pediu = ''; export const ligar = u => { U = u; };
const $ = i => document.getElementById(i), META = 12, CORES = ['#F8EBEB', '#F1A4AC', '#F3EFE4', '#DDB9BD', '#ECE8F1', '#F6D3D6'];
const mes = () => key().slice(0, 7), nomeM = m => new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long' }), dia = d => +d.slice(8) + '/' + +d.slice(5, 7);
const todos = () => lista('res'), roda = () => todos().filter(x => !x.ok), fui = () => todos().filter(x => x.ok).sort((a, b) => a.ok < b.ok ? 1 : -1);
export const doMes = () => roda().find(x => x.m === mes()), foiNoMes = () => todos().some(x => x.ok?.startsWith(mes()));
// A partir do dia 20 a agenda lembra de girar, só se ela ainda não girou no mês.
export const lembra = () => +key().slice(8) >= 20 && roda().length > 1 && !doMes() && !foiNoMes() ? [{ id: 'roleta', k: key(), h: '', t: `Restaurante de ${nomeM(mes())}`, x: 'Está na hora de girar a roleta', prox: 1, ok: false }] : [];
// ---------- o desenho ----------
const pt = (a, r) => `${(150 + r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(150 - r * Math.cos(a * Math.PI / 180)).toFixed(2)}`;
// Cada fatia leva a foto, ou a primeira letra quando não tem foto. Com nada guardado, a roda aparece vazia, com doze lugares.
function disco(L, mini) {
  const n = L.length || META, p = 360 / n, R = n > 8 ? 22 : n > 5 ? 28 : 36, cor = i => L.length ? CORES[i === n - 1 && n % CORES.length === 1 ? 2 : i % CORES.length] : i % 2 ? '#F8EBEB' : '#FFFFFF';
  const fatias = n === 1 ? `<circle cx="150" cy="150" r="140" fill="${cor(0)}"/>` : Array.from({ length: n }, (_, i) => `<path d="M150 150L${pt(i * p, 140)}A140 140 0 ${p > 180 ? 1 : 0} 1 ${pt((i + 1) * p, 140)}Z" fill="${cor(i)}"/>`).join('');
  const caras = mini ? '' : L.map((x, i) => { const a = (i + .5) * p, r = n === 1 ? 84 : 104, cx = 150 + r * Math.sin(a * Math.PI / 180), cy = 150 - r * Math.cos(a * Math.PI / 180), f = x.f && N.foto(x.f); return `<g transform="rotate(${a.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)})"><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${R}" fill="#fff"/>${f ? `<clipPath id="rs-c${i}"><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${R - 2}"/></clipPath><image href="${f}" x="${(cx - R).toFixed(2)}" y="${(cy - R).toFixed(2)}" width="${R * 2}" height="${R * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#rs-c${i})"/>` : `<text x="${cx.toFixed(2)}" y="${(cy + R * .32).toFixed(2)}" font-size="${R}" text-anchor="middle">${U.esc([...x.t][0].toUpperCase())}</text>`}</g>`; }).join('');
  return `<svg class="rsd" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="146" fill="#fff" stroke="none"/>${fatias}${caras}<circle cx="150" cy="150" r="22" fill="#fff"/><use href="#flr" x="136" y="136" width="28" height="28" class="rsf"/></svg>`;
}
// A roda de verdade: polaroides em volta de um disco enorme, que gira e traz uma de cada vez para a frente, em pé.
const LARG = 152, ALT = 200, cara = x => { const f = x.f && N.foto(x.f); return `<i class="${f ? '' : 'sf'}">${f ? `<img src="${f}" alt="">` : U.esc([...x.t][0].toUpperCase())}</i>`; };
const voltas = L => Math.max(1, Math.ceil(9 / L.length)) * L.length;
function roda_(L) {
  const q = voltas(L), p = 360 / q, R = Math.round(q * (LARG + 24) / (2 * Math.PI)), d = R - 64, xy = (a, r) => `${(R + r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(R - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
  return `<div class="rwj"><svg class="rsp" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14l-7 17z"/></svg><div class="rw" style="width:${R * 2}px;height:${R * 2}px;margin-left:${-R}px;top:${40 + ALT / 2}px"><svg viewBox="0 0 ${R * 2} ${R * 2}" aria-hidden="true"><circle cx="${R}" cy="${R}" r="${d + 12}" fill="#fff"/>${Array.from({ length: q }, (_, i) => `<path d="M${R} ${R}L${xy((i - .5) * p, d)}A${d} ${d} 0 0 1 ${xy((i + .5) * p, d)}Z" fill="${CORES[i % 6]}"/>`).join('')}</svg>${Array.from({ length: q }, (_, i) => `<div class="rwc" style="transform:rotate(${(i * p).toFixed(2)}deg) translateY(${-R}px)">${cara(L[i % L.length])}<b>${U.esc(L[i % L.length].t)}</b></div>`).join('')}</div></div>`;
}
const leque = (L, D) => { const F = [...L.filter(x => x !== D && x.f && N.foto(x.f)).slice(-2), ...(D?.f && N.foto(D.f) ? [D] : L.filter(x => x.f && N.foto(x.f)).slice(0, L.length > 2 ? 1 : 0))]; return F.length ? `<span class="rsl" aria-hidden="true">${F.map(x => `<i><img src="${N.foto(x.f)}" alt=""></i>`).join('')}</span>` : disco(L, 1); };
const cartao = x => `<button class="rsc" data-r="abre" data-i="${U.esc(x.id)}">${cara(x)}<b>${U.esc(x.t)}</b>${x.ok ? `<em>${dia(x.ok)}</em>${x.n ? estrelas(x.n) : ''}` : x.o ? `<em>${U.esc(x.o)}</em>` : ''}</button>`;
export function desenha(vendo) {
  const L = roda(), F = fui(), D = doMes(), n = todos().length, vai = nomeM(mes());
  $('rs-mu').innerHTML = `<button class="rsm" data-r="ir">${leque(L, L.find(x => x.id === D?.id))}<span><b>${D ? U.esc(D.t) : n ? `${n} de ${META}` : 'Monte a sua roleta'}</b><em>${D ? `O restaurante de ${vai}` : n ? F.length ? `${F.length === 1 ? 'Um já conhecido' : F.length + ' já conhecidos'}` : 'Um lugar novo por mês' : 'Você guarda os lugares e ela escolhe'}</em></span>${U.SETA}</button>`;
  if (!vendo || girando) return;
  $('rs-q').textContent = D ? `em ${vai} é` : L.length > 1 ? `qual vai ser o de ${vai}?` : 'um lugar novo por mês';
  $('rs-to').innerHTML = D ? `<div class="rsb">${cara(D)}<h3>${U.esc(D.t)}</h3>${D.o ? `<p class="no">${U.esc(D.o)}</p>` : ''}</div>${D.ev && E().ev[D.ev] && !E().ev[D.ev].del ? `<p>Marcado para ${dia(E().ev[D.ev].d)}${E().ev[D.ev].h ? ', às ' + U.esc(E().ev[D.ev].h) : ''}.</p>` : ''}<div class="li"><button class="bt" data-r="fui" data-i="${U.esc(D.id)}">Já fui</button><button class="lk" data-r="marca" data-i="${U.esc(D.id)}">${D.ev && !E().ev[D.ev]?.del ? 'Mudar o dia' : 'Marcar o dia na agenda'}</button>${L.length > 1 ? '<button class="lk" data-r="outra">Girar de novo</button>' : ''}</div>`
    : `${L.length > 1 ? `${roda_(L)}<button class="rwb" data-r="gira">Girar</button>` : `<div class="rsr">${disco(L)}</div>`}<p class="rsn" id="rs-n" role="status">${L.length > 1 ? foiNoMes() ? `Você já conheceu um lugar em ${vai}.` : '' : L.length ? 'Guarde mais um para poder girar.' : 'Guarde os lugares que você quer conhecer. Com dois já dá para girar.'}</p>${L.length > 1 ? '' : '<button class="bt larga" data-r="novo">Colocar um restaurante</button>'}`;
  $('rs-li').innerHTML = `${L.length ? `<section class="se"><h3>Quero conhecer</h3><p class="avh">${n < META ? `${n} de ${META}, ${META - n === 1 ? 'falta 1' : 'faltam ' + (META - n)}` : `${L.length} ${L.length === 1 ? 'lugar' : 'lugares'} para este ano`}</p><div class="rsq">${L.slice().reverse().map(cartao).join('')}</div></section>` : ''}${F.length ? `<section class="se"><h3>Já conheci</h3><div class="rsq">${F.map(cartao).join('')}</div></section>` : ''}`;
  fotos();
}
// As fotos de outro aparelho chegam uma vez, quando ela abre a roleta.
async function fotos() { const q = todos().filter(x => x.f && !N.foto(x.f)).map(x => x.f), c = q.join(); if (!q.length || c === pediu) return; pediu = c; for (const f of q) await N.carregar(f); if (q.some(f => N.foto(f))) U.draw(); }
// ---------- girar ----------
const sorte = n => { const a = new Uint32Array(1), m = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
function gira(menos = '') {
  const L = roda(), P = L.filter(x => x.id !== menos); if (girando || !P.length || L.length < 2) return;
  const x = P[sorte(P.length)], q = voltas(L), i = L.findIndex(y => y.id === x.id) + L.length * sorte(q / L.length), rapido = matchMedia('(prefers-reduced-motion:reduce)').matches, tempo = rapido ? 50 : 5000;
  girando = 1; const d = document.querySelector('#rs-to .rw'), b = document.querySelector('#rs-to .rwb'); b.disabled = true; graus = -(360 * 4 + i * 360 / q);
  d.style.transition = rapido ? 'none' : `transform ${tempo - 900}ms cubic-bezier(.15,.75,.15,1)`; d.getBoundingClientRect(); d.style.transform = `rotate(${graus}deg)`; scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => {
    girando = 0; if (!N.conta()) return; if (!E().res[x.id] || E().res[x.id].del) return U.draw();
    for (const y of L) if (y.m === mes() && y.id !== x.id) por('res', y.id, { m: '' }); por('res', x.id, { m: mes() }); U.draw(); if ($('dlg').open) return;
    const f = x.f && N.foto(x.f); U.abre(x.t, `<p>É o seu restaurante de ${nomeM(mes())}.</p>${f ? `<img class="rsg" src="${f}" alt="">` : '<div class="fst"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#flr"/></svg></div>'}${x.o ? `<p class="no" style="margin-top:16px">${U.esc(x.o)}</p>` : ''}<div class="li"><button class="bt" data-r="marca" data-i="${U.esc(x.id)}">Marcar o dia</button><button class="lk" data-sai>Depois eu marco</button></div>`);
  }, tempo);
}
// ---------- janelas ----------
function form(x = {}, id = '') {
  ed = { id, f: x.f || '', nova: '' };
  U.abre(id ? 'Restaurante' : 'Novo restaurante', `<div id="rs-pv"></div><label class="cp">Nome<input id="rs-t" value="${U.esc(x.t || '')}" maxlength="60" autocomplete="off"></label><label class="cp">Onde fica ou o que provar (se quiser)<input id="rs-o" value="${U.esc(x.o || '')}" maxlength="90" autocomplete="off"></label><p class="er" id="rs-e" role="alert"></p><div class="li"><button class="bt" data-r="guarda">Guardar</button>${id ? `${x.ok ? '<button class="lk" data-r="volta">Colocar de volta na roleta</button>' : `<button class="lk" data-r="fui" data-i="${U.esc(id)}">Já fui nesse</button>`}<button class="lk" data-r="tira">Apagar</button>` : ''}</div>`); previa();
}
function previa() { const f = ed.nova || (ed.f && N.foto(ed.f)); $('rs-pv').innerHTML = `${f ? `<img class="rsg" src="${f}" alt="">` : ''}<button class="${f ? 'lk' : 'rsa'}" data-r="foto">${f ? 'Trocar a foto' : U.MAIS + 'Colocar uma foto'}</button>`; }
export async function recebe(file, reduzir) { if (!ed || !$('rs-pv')) return; try { ed.nova = await reduzir(file, 900, .82); if ($('rs-pv')) previa(); } catch { if ($('rs-e')) $('rs-e').textContent = 'Não consegui abrir essa foto. Tente um print dela.'; } }
async function guarda(b) {
  const t = $('rs-t').value.trim(), o = $('rs-o').value.trim(), er = s => { if ($('rs-e')) $('rs-e').textContent = s; b.disabled = false; b.textContent = 'Guardar'; }; if (!t) return er('Escreva o nome do restaurante.');
  if (todos().some(x => x.id !== ed.id && x.t.toLowerCase() === t.toLowerCase())) return er('Esse já está na sua lista.');
  const meu = ed; let f = ed.f; if (ed.nova) { b.disabled = true; b.textContent = 'Guardando...'; f = 'c-r' + Date.now().toString(36); try { await N.guardarFoto(f, ed.nova); } catch { return er('A foto não foi guardada. Confira a internet e tente de novo.'); } if (meu.f) N.apagarFoto(meu.f).catch(() => {}); }
  por('res', meu.id, { t, o, f }); if (ed === meu && $('rs-pv')) $('dlg').close(); U.draw();
}
const sabado = () => mais((6 - wd(key()) + 7) % 7 || 7);
function marca(id) { const x = E().res[id], e = x.ev && E().ev[x.ev] && !E().ev[x.ev].del ? E().ev[x.ev] : null; ed = { id }; U.abre('Que dia você vai?', `<p>${U.esc(x.t)}</p><div class="dd"><label class="cp">Dia<input id="rs-d" type="date" min="${key()}" value="${e && e.d >= key() ? e.d : sabado()}"></label><label class="cp">Hora<input id="rs-h" type="time" value="${U.esc(e ? e.h : '20:00')}"></label></div><p class="er" id="rs-e" role="alert"></p><div class="li"><button class="bt" data-r="marcou">Guardar</button></div>`); }
function fuiEm(id) { const x = E().res[id], e = x.ev && E().ev[x.ev]; ed = { id, n: x.n || 0 }; U.abre('Como foi?', `<p>${U.esc(x.t)}</p><label class="cp">Quando você foi<input id="rs-d" type="date" max="${key()}" value="${x.ok || (e && !e.del && e.d <= key() ? e.d : key())}"></label><p class="rt">Sua nota</p><div class="es5 gr" id="rs-es">${[1, 2, 3, 4, 5].map(i => `<button data-r="nota" data-i="${i}" class="${i <= ed.n ? 'f' : ''}" aria-label="Nota ${i}">${EST}</button>`).join('')}</div><p class="er" id="rs-e" role="alert"></p><div class="li"><button class="bt" data-r="foi">Guardar</button></div>`); }
const dataOk = d => /^\d{4}-\d\d-\d\d$/.test(d);
export function toque(D, b) {
  const a = D.r, fim = () => { $('dlg').close(); U.draw(); };
  if (a === 'ir') U.ir('rest'); else if (a === 'novo') form(); else if (a === 'abre') form(E().res[D.i], D.i);
  else if (a === 'foto') $('arqr').click(); else if (a === 'guarda') guarda(b);
  else if (a === 'gira') gira();
  else if (a === 'outra') { const x = doMes(); por('res', x.id, { m: '' }); U.draw(); gira(x.id); }
  else if (a === 'marca') marca(D.i);
  else if (a === 'marcou') { const d = $('rs-d').value, h = $('rs-h').value, x = E().res[ed.id]; if (!dataOk(d) || d < key()) { $('rs-e').textContent = 'Escolha um dia de hoje em diante.'; return; } const ev = por('ev', x.ev && E().ev[x.ev] && !E().ev[x.ev].del ? x.ev : '', { t: 'Restaurante: ' + x.t, d, h, a: 'pes' }); por('res', ed.id, { ev }); fim(); }
  else if (a === 'fui') fuiEm(D.i);
  else if (a === 'nota') { ed.n = ed.n === +D.i ? 0 : +D.i; $('rs-es').querySelectorAll('button').forEach((x, i) => x.classList.toggle('f', i < ed.n)); }
  else if (a === 'foi') { const d = $('rs-d').value, x = E().res[ed.id], e = x.ev && E().ev[x.ev]; if (!dataOk(d) || d > key()) { $('rs-e').textContent = 'Confira o dia.'; return; } if (e && !e.del) por('ev', x.ev, { ok: { ...e.ok, [e.d]: 1 } }); por('res', ed.id, { ok: d, n: ed.n }); fim(); }
  else if (a === 'volta') { por('res', ed.id, { ok: '', m: '', ev: '' }); fim(); }
  else if (a === 'tira') { const x = E().res[ed.id]; U.abre('Apagar?', `<p>${U.esc(x.t)} sai da sua lista, com a foto.</p><div class="li"><button class="bt" data-r="sim">Apagar</button><button class="lk" data-sai>Deixar como está</button></div>`); }
  else if (a === 'sim') { const x = E().res[ed.id]; if (x.f) N.apagarFoto(x.f).catch(() => {}); tirar('res', ed.id); fim(); }
}
